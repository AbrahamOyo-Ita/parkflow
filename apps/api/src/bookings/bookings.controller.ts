import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";
import { AuthGuard, AuthUser, Roles } from "../auth/auth.guard";
import { BookingsService } from "./bookings.service";

@Controller("bookings")
@UseGuards(AuthGuard)
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Post("hold")
  hold(@Req() req: Request & { user: AuthUser }, @Body() body: { facilityId: string; vehicleId: string; startTime: string; durationMinutes: number }) {
    return this.bookings.hold(req.user, body);
  }

  @Post()
  confirm(
    @Req() req: Request & { user: AuthUser },
    @Body() body: { holdId: string; paymentMethodToken?: string; simulateFailure?: boolean },
  ) {
    return this.bookings.confirm(req.user, body.holdId, body.paymentMethodToken ?? "visa_4242", body.simulateFailure);
  }

  @Get()
  list(@Req() req: Request & { user: AuthUser }) {
    return this.bookings.listForUser(req.user.id);
  }

  @Get(":id")
  get(@Req() req: Request & { user: AuthUser }, @Param("id") id: string) {
    return this.bookings.get(id, req.user);
  }

  @Post(":id/cancel")
  cancel(@Req() req: Request & { user: AuthUser }, @Param("id") id: string) {
    return this.bookings.cancel(id, req.user);
  }

  @Post(":id/check-in")
  checkIn(@Req() req: Request & { user: AuthUser }, @Param("id") id: string) {
    return this.bookings.checkIn(id, req.user);
  }

  @Post(":id/check-out")
  checkOut(@Req() req: Request & { user: AuthUser }, @Param("id") id: string) {
    return this.bookings.checkOut(id, req.user);
  }
}

@Controller("pricing")
@UseGuards(AuthGuard)
export class PricingController {
  constructor(private readonly bookings: BookingsService) {}

  @Get("quote")
  quote(@Query() query: { facilityId: string; durationMinutes: string; startTime: string }) {
    return this.bookings.quote(query.facilityId, Number(query.durationMinutes), new Date(query.startTime));
  }
}
