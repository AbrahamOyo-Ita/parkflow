import { Body, Controller, Delete, Get, Param, Post, Put, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";
import { AuthGuard, AuthUser } from "../auth/auth.guard";
import { PrismaService } from "../prisma.service";
import { vehicleSchema } from "@parkflow/validation";

@Controller("vehicles")
@UseGuards(AuthGuard)
export class VehiclesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  list(@Req() req: Request & { user: AuthUser }) {
    return this.prisma.vehicle.findMany({ where: { userId: req.user.id } });
  }

  @Post()
  create(@Req() req: Request & { user: AuthUser }, @Body() body: unknown) {
    const data = vehicleSchema.parse(body);
    return this.prisma.vehicle.create({ data: { ...data, userId: req.user.id } });
  }

  @Put(":id")
  async update(@Req() req: Request & { user: AuthUser }, @Param("id") id: string, @Body() body: unknown) {
    const data = vehicleSchema.partial().parse(body);
    const existing = await this.prisma.vehicle.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return { error: { code: "NOT_FOUND", message: "Vehicle not found", requestId: "" } };
    return this.prisma.vehicle.update({ where: { id }, data });
  }

  @Delete(":id")
  async remove(@Req() req: Request & { user: AuthUser }, @Param("id") id: string) {
    const existing = await this.prisma.vehicle.findFirst({ where: { id, userId: req.user.id } });
    if (!existing) return { error: { code: "NOT_FOUND", message: "Vehicle not found", requestId: "" } };
    return this.prisma.vehicle.delete({ where: { id } });
  }
}
