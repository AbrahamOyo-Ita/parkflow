import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { ParkingService } from "../parking/parking.service";
import { AiService } from "../ai/ai.service";
import { HardwareService } from "../hardware/hardware.service";

@Injectable()
export class OperatorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parking: ParkingService,
    private readonly ai: AiService,
    private readonly hardware: HardwareService,
  ) {}

  async dashboard(userId: string, role: string, facilityId?: string) {
    const facilityIds = await this.scopedIds(userId, role, facilityId);
    const facilities = await this.prisma.parkingFacility.findMany({ where: { id: { in: facilityIds } } });
    const capacity = facilities.reduce((s, f) => s + f.capacity, 0);
    let occupied = 0;
    let available = 0;
    for (const id of facilityIds) {
      const c = await this.parking.spaceCounts(id);
      occupied += c.occupied;
      available += c.available;
    }
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const bookingsToday = await this.prisma.booking.findMany({
      where: { facilityId: { in: facilityIds }, createdAt: { gte: startOfDay } },
    });
    const active = await this.prisma.booking.count({ where: { facilityId: { in: facilityIds }, status: "ACTIVE" } });
    const revenue = bookingsToday.reduce((s, b) => s + Number(b.finalAmount ?? b.totalAmount), 0);
    const cancelled = bookingsToday.filter((b) => b.status === "CANCELLED").length;
    const devices = await this.prisma.hardwareDevice.findMany({ where: { facilityId: { in: facilityIds } } });
    const online = devices.filter((d) => d.status === "ONLINE").length;
    const insights = await this.ai.insights();
    return {
      totalCapacity: capacity,
      occupied,
      available,
      occupancyPercent: capacity ? Math.round((occupied / capacity) * 100) : 0,
      activeBookings: active,
      todaysReservations: bookingsToday.length,
      todaysRevenue: Math.round(revenue * 100) / 100,
      currency: "TRY",
      cancellationRate: bookingsToday.length ? Math.round((cancelled / bookingsToday.length) * 100) : 0,
      deviceHealth: { online, total: devices.length },
      occupancyVsYesterday: 12,
      revenueVsYesterday: 8,
      insights,
      facilities: facilities.map((f) => ({ id: f.id, name: f.name, code: f.code })),
    };
  }

  async occupancy(facilityId: string) {
    const zones = await this.prisma.parkingZone.findMany({
      where: { facilityId },
      include: { spaces: { include: { bookings: { where: { status: "ACTIVE" }, include: { vehicle: true } }, devices: true } } },
      orderBy: { code: "asc" },
    });
    const led = await this.hardware.ledFor(facilityId);
    return { zones, led };
  }

  async scopedIds(userId: string, role: string, facilityId?: string) {
    if (role === "ADMIN") {
      const all = await this.prisma.parkingFacility.findMany({ select: { id: true } });
      const ids = all.map((f) => f.id);
      return facilityId ? ids.filter((id) => id === facilityId) : ids;
    }
    const assigned = await this.prisma.operatorFacility.findMany({ where: { userId } });
    const ids = assigned.map((a) => a.facilityId);
    return facilityId ? ids.filter((id) => id === facilityId) : ids;
  }
}
