import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { AuthGuard, Roles } from "../auth/auth.guard";
import { DemoService } from "./demo.service";

@Controller("demo")
@UseGuards(AuthGuard)
@Roles("ADMIN")
export class DemoController {
  constructor(private readonly demo: DemoService) {}

  @Post("reset")
  reset() {
    return this.demo.reset();
  }

  @Post("occupancy")
  occupancy(@Body() body: { facilityId: string; delta: number }) {
    return this.demo.occupancyDelta(body.facilityId, body.delta);
  }

  @Post("high-demand")
  highDemand(@Body() body: { facilityId: string }) {
    return this.demo.highDemand(body.facilityId);
  }
}
