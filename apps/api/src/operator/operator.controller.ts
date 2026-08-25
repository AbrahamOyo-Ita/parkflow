import { Controller, Get, Param, Query, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";
import { AuthGuard, AuthUser, Roles } from "../auth/auth.guard";
import { OperatorService } from "./operator.service";
import { BookingsService } from "../bookings/bookings.service";
import { HardwareService } from "../hardware/hardware.service";

@Controller("operator")
@UseGuards(AuthGuard)
@Roles("OPERATOR", "ADMIN")
export class OperatorController {
  constructor(
    private readonly operator: OperatorService,
    private readonly bookings: BookingsService,
    private readonly hardware: HardwareService,
  ) {}

  @Get("dashboard")
  dashboard(@Req() req: Request & { user: AuthUser }, @Query("facilityId") facilityId?: string) {
    return this.operator.dashboard(req.user.id, req.user.role, facilityId);
  }

  @Get("facilities/:id/occupancy")
  occupancy(@Param("id") id: string) {
    return this.operator.occupancy(id);
  }

  @Get("bookings")
  bookingsList(@Query() query: { q?: string; status?: string; facilityId?: string }) {
    return this.bookings.operatorList(query);
  }

  @Get("devices")
  devices(@Query("facilityId") facilityId?: string) {
    return this.hardware.list(facilityId);
  }
}
