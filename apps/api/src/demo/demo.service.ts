import { execSync } from "node:child_process";
import { ForbiddenException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { HardwareService } from "../hardware/hardware.service";
import { BookingsService } from "../bookings/bookings.service";
import { ParkingService } from "../parking/parking.service";
import { RealtimeService } from "../realtime/realtime.service";
import path from "node:path";

@Injectable()
export class DemoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hardware: HardwareService,
    private readonly bookings: BookingsService,
    private readonly parking: ParkingService,
    private readonly realtime: RealtimeService,
  ) {}

  assertEnabled() {
    if (process.env.DEMO_MODE !== "true") {
      throw new ForbiddenException({ error: { code: "DEMO_DISABLED", message: "Demo controls are disabled.", requestId: "" } });
    }
  }

  async reset() {
    this.assertEnabled();
    const cwd = path.resolve(__dirname, "../../../packages/database");
    execSync("pnpm seed", { cwd, stdio: "inherit", env: process.env });
    return { ok: true, message: "Demo data restored to deterministic investor state." };
  }

  async occupancyDelta(facilityId: string, delta: number) {
    this.assertEnabled();
    if (delta > 0) {
      const spaces = await this.prisma.parkingSpace.findMany({ where: { facilityId, status: "AVAILABLE" }, take: delta });
      for (const s of spaces) await this.prisma.parkingSpace.update({ where: { id: s.id }, data: { status: "OCCUPIED" } });
    } else {
      const spaces = await this.prisma.parkingSpace.findMany({ where: { facilityId, status: "OCCUPIED" }, take: Math.abs(delta) });
      for (const s of spaces) await this.prisma.parkingSpace.update({ where: { id: s.id }, data: { status: "AVAILABLE" } });
    }
    await this.hardware.simulate("led_update", facilityId);
    const counts = await this.parking.spaceCounts(facilityId);
    this.realtime.emit("occupancy.changed", { facilityId, ...counts });
    return counts;
  }

  async highDemand(facilityId: string) {
    this.assertEnabled();
    const available = await this.prisma.parkingSpace.count({ where: { facilityId, status: "AVAILABLE" } });
    const targetFree = Math.max(4, Math.floor(available * 0.15));
    const toOccupy = available - targetFree;
    return this.occupancyDelta(facilityId, toOccupy);
  }
}
