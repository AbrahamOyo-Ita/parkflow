import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { AuthGuard, Public } from "../auth/auth.guard";
import { ParkingService } from "./parking.service";

@Controller("parking")
@UseGuards(AuthGuard)
export class ParkingController {
  constructor(private readonly parking: ParkingService) {}

  @Public()
  @Get("facilities")
  list(@Query() query: Record<string, string>) {
    return this.parking.list(query);
  }

  @Public()
  @Get("nearby")
  nearby(@Query() query: Record<string, string>) {
    return this.parking.nearby(query);
  }

  @Public()
  @Get("facilities/:id/availability")
  availability(@Param("id") id: string) {
    return this.parking.availability(id);
  }

  @Public()
  @Get("facilities/:id")
  get(@Param("id") id: string, @Query() query: Record<string, string>) {
    const origin = query.latitude && query.longitude ? { lat: Number(query.latitude), lng: Number(query.longitude) } : undefined;
    return this.parking.get(id, origin);
  }
}
