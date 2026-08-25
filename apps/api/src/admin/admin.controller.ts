import { Body, Controller, Get, Param, Patch, Query, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";
import { AuthGuard, AuthUser, Roles } from "../auth/auth.guard";
import { PrismaService } from "../prisma.service";
import { OperatorService } from "../operator/operator.service";
import { facilityUpdateSchema } from "@parkflow/validation";

@Controller("admin")
@UseGuards(AuthGuard)
@Roles("ADMIN")
export class AdminController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly operator: OperatorService,
  ) {}

  @Get("overview")
  overview(@Req() req: Request & { user: AuthUser }) {
    return this.operator.dashboard(req.user.id, "ADMIN");
  }

  @Get("users")
  users() {
    return this.prisma.user.findMany({
      select: { id: true, email: true, firstName: true, lastName: true, role: true, status: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
  }

  @Get("facilities")
  facilities() {
    return this.prisma.parkingFacility.findMany({ orderBy: { name: "asc" } });
  }

  @Patch("facilities/:id")
  async updateFacility(@Req() req: Request & { user: AuthUser }, @Param("id") id: string, @Body() body: unknown) {
    const data = facilityUpdateSchema.parse(body);
    const updated = await this.prisma.parkingFacility.update({ where: { id }, data });
    await this.prisma.auditLog.create({
      data: { actorId: req.user.id, action: "FACILITY_UPDATED", entity: "ParkingFacility", entityId: id, metadata: data as object },
    });
    return updated;
  }

  @Get("audit")
  audit() {
    return this.prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { actor: true } });
  }
}

@Controller("support")
@UseGuards(AuthGuard)
@Roles("SUPPORT", "ADMIN")
export class SupportController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("search")
  async search(@Query("q") q = "") {
    const users = await this.prisma.user.findMany({
      where: { OR: [{ email: { contains: q, mode: "insensitive" } }, { lastName: { contains: q, mode: "insensitive" } }] },
      select: { id: true, email: true, firstName: true, lastName: true, role: true },
      take: 20,
    });
    const bookings = await this.prisma.booking.findMany({
      where: { OR: [{ bookingNumber: { contains: q, mode: "insensitive" } }, { vehicle: { licensePlate: { contains: q, mode: "insensitive" } } }] },
      include: { facility: true, user: true, vehicle: true },
      take: 20,
    });
    return { users, bookings };
  }
}
