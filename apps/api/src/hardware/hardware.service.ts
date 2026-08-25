import { ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { RealtimeService } from "../realtime/realtime.service";
import { MockBarrierProvider, MockDisplayProvider, MockSensorProvider } from "./providers";
import { hardwareEventSchema } from "@parkflow/validation";

@Injectable()
export class HardwareService {
  private barrier = new MockBarrierProvider();
  private display = new MockDisplayProvider();
  private sensor = new MockSensorProvider();

  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeService,
  ) {}

  async list(facilityId?: string) {
    return this.prisma.hardwareDevice.findMany({
      where: facilityId ? { facilityId } : undefined,
      include: { facility: true, zone: true },
      orderBy: { externalId: "asc" },
    });
  }

  async events(facilityId?: string) {
    return this.prisma.hardwareEvent.findMany({
      where: facilityId ? { facilityId } : undefined,
      include: { device: true },
      orderBy: { createdAt: "desc" },
      take: 80,
    });
  }

  async ingest(raw: unknown, apiKey?: string) {
    if (apiKey !== (process.env.HARDWARE_API_KEY ?? "parkflow-hardware-demo-key")) {
      throw new UnauthorizedException({ error: { code: "INVALID_API_KEY", message: "Hardware API key rejected.", requestId: "" } });
    }
    const event = hardwareEventSchema.parse(raw);
    const device = await this.prisma.hardwareDevice.findUnique({ where: { externalId: event.deviceId } });
    await this.prisma.hardwareEvent.create({
      data: {
        deviceId: device?.id,
        facilityId: device?.facilityId,
        eventType: event.eventType,
        payloadSummary: `${event.provider}:${event.eventType}`,
        payload: event.payload as object,
        status: "PROCESSED",
      },
    });
    if (device && event.eventType === "SENSOR_OFFLINE") {
      await this.prisma.hardwareDevice.update({ where: { id: device.id }, data: { status: "OFFLINE" } });
      this.realtime.emit("device.status.changed", { deviceId: device.externalId, status: "OFFLINE" });
    }
    if (device && event.eventType === "SENSOR_ONLINE") {
      await this.prisma.hardwareDevice.update({ where: { id: device.id }, data: { status: "ONLINE" } });
      this.realtime.emit("device.status.changed", { deviceId: device.externalId, status: "ONLINE" });
    }
    if (device && event.eventType === "SPACE_OCCUPIED" && device.spaceId) {
      await this.prisma.parkingSpace.update({ where: { id: device.spaceId }, data: { status: "OCCUPIED" } });
      await this.sensor.processEvent({ deviceId: device.externalId, eventType: event.eventType });
    }
    if (device && event.eventType === "SPACE_RELEASED" && device.spaceId) {
      await this.prisma.parkingSpace.update({ where: { id: device.spaceId }, data: { status: "AVAILABLE" } });
    }
    return { ok: true };
  }

  async simulate(command: string, facilityId: string, extra?: Record<string, string>) {
    const devices = await this.prisma.hardwareDevice.findMany({ where: { facilityId } });
    const barrier = devices.find((d) => d.type === "BARRIER" && (d.metadata as { direction?: string }).direction === "entry") ?? devices.find((d) => d.type === "BARRIER");
    const led = devices.find((d) => d.type === "LED_GUIDANCE");
    if (command === "barrier_open" && barrier) {
      await this.barrier.openBarrier(barrier.externalId);
      await this.prisma.hardwareDevice.update({
        where: { id: barrier.id },
        data: { metadata: { ...(barrier.metadata as object), state: "OPEN" } },
      });
      this.realtime.emit("barrier.opened", { facilityId, deviceId: barrier.externalId });
    }
    if (command === "barrier_close" && barrier) {
      await this.barrier.closeBarrier(barrier.externalId);
      await this.prisma.hardwareDevice.update({
        where: { id: barrier.id },
        data: { metadata: { ...(barrier.metadata as object), state: "CLOSED" } },
      });
      this.realtime.emit("barrier.closed", { facilityId, deviceId: barrier.externalId });
    }
    if (command === "device_fail" && extra?.deviceId) {
      await this.prisma.hardwareDevice.update({ where: { externalId: extra.deviceId }, data: { status: "ERROR" } });
      this.realtime.emit("device.status.changed", { deviceId: extra.deviceId, status: "ERROR" });
    }
    if (command === "device_restore" && extra?.deviceId) {
      await this.prisma.hardwareDevice.update({ where: { externalId: extra.deviceId }, data: { status: "ONLINE" } });
      this.realtime.emit("device.status.changed", { deviceId: extra.deviceId, status: "ONLINE" });
    }
    if (led) {
      const available = await this.prisma.parkingSpace.count({ where: { facilityId, status: "AVAILABLE" } });
      const facility = await this.prisma.parkingFacility.findUniqueOrThrow({ where: { id: facilityId } });
      const zones = await this.prisma.parkingZone.findMany({ where: { facilityId } });
      const zoneLines = await Promise.all(
        zones.map(async (z) => {
          const free = await this.prisma.parkingSpace.count({ where: { zoneId: z.id, status: "AVAILABLE" } });
          return `${z.name.toUpperCase()}: ${free}`;
        }),
      );
      const message = `${facility.name.toUpperCase()}\nAVAILABLE: ${available}\n${zoneLines.slice(0, 2).join("\n")}`;
      await this.display.updateMessage(led.externalId, message);
      await this.prisma.hardwareDevice.update({ where: { id: led.id }, data: { displayMessage: message } });
      this.realtime.emit("display.updated", { facilityId, message });
    }
    await this.prisma.hardwareEvent.create({
      data: {
        facilityId,
        deviceId: barrier?.id,
        eventType: command.toUpperCase(),
        payloadSummary: command,
        payload: extra ?? {},
        status: "PROCESSED",
      },
    });
    return { ok: true };
  }

  async onCheckIn(facilityId: string, spaceCode: string) {
    await this.simulate("barrier_open", facilityId, { spaceCode });
    setTimeout(() => {
      void this.simulate("barrier_close", facilityId);
    }, 1500);
  }

  async onCheckOut(facilityId: string) {
    await this.simulate("barrier_open", facilityId, { direction: "exit" });
    setTimeout(() => {
      void this.simulate("barrier_close", facilityId);
    }, 1500);
  }

  async ledFor(facilityId: string) {
    return this.prisma.hardwareDevice.findFirst({ where: { facilityId, type: "LED_GUIDANCE" } });
  }

  assertDemo() {
    if (process.env.DEMO_MODE !== "true") {
      throw new ForbiddenException({ error: { code: "DEMO_DISABLED", message: "Demo controls are disabled.", requestId: "" } });
    }
  }
}
