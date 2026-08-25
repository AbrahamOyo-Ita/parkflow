import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { AuthGuard, Roles } from "../auth/auth.guard";
import { PrismaService } from "../prisma.service";

@Controller("analytics")
@UseGuards(AuthGuard)
@Roles("OPERATOR", "ADMIN")
export class AnalyticsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async get(@Query("facilityId") facilityId?: string) {
    const snapshots = await this.prisma.occupancySnapshot.findMany({
      where: facilityId ? { facilityId } : undefined,
      orderBy: { capturedAt: "asc" },
      take: 168,
    });
    const bookings = await this.prisma.booking.findMany({
      where: facilityId ? { facilityId } : undefined,
      orderBy: { createdAt: "asc" },
    });
    const occupancy = snapshots.map((s) => ({ t: s.capturedAt, v: Number(s.occupancy) }));
    const revenue = bookings.map((b) => ({ t: b.createdAt, v: Number(b.finalAmount ?? b.totalAmount), status: b.status }));
    const byHour = Array.from({ length: 24 }, (_, hour) => {
      const vals = snapshots.filter((s) => s.capturedAt.getHours() === hour).map((s) => Number(s.occupancy));
      return { hour, occupancy: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0 };
    });
    return { occupancy, revenue, peakHours: byHour, bookingCount: bookings.length };
  }
}
