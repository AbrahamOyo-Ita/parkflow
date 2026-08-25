import { Body, Controller, Get, Headers, Post, Query, UseGuards } from "@nestjs/common";
import { AuthGuard, Public, Roles } from "../auth/auth.guard";
import { HardwareService } from "./hardware.service";

@Controller("hardware")
@UseGuards(AuthGuard)
export class HardwareController {
  constructor(private readonly hardware: HardwareService) {}

  @Public()
  @Post("events")
  ingest(@Body() body: unknown, @Headers("x-api-key") apiKey?: string) {
    return this.hardware.ingest(body, apiKey);
  }

  @Roles("OPERATOR", "ADMIN")
  @Get("devices")
  devices(@Query("facilityId") facilityId?: string) {
    return this.hardware.list(facilityId);
  }

  @Roles("OPERATOR", "ADMIN")
  @Get("events")
  events(@Query("facilityId") facilityId?: string) {
    return this.hardware.events(facilityId);
  }

  @Roles("OPERATOR", "ADMIN")
  @Post("simulate")
  simulate(@Body() body: { command: string; facilityId: string; deviceId?: string }) {
    this.hardware.assertDemo();
    return this.hardware.simulate(body.command, body.facilityId, { deviceId: body.deviceId ?? "" });
  }
}
