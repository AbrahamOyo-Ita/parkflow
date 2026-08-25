import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { AuthGuard, Public, Roles } from "../auth/auth.guard";
import { AiService } from "./ai.service";

@Controller("ai")
@UseGuards(AuthGuard)
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Public()
  @Get("recommendations")
  recommendations(@Query("latitude") latitude = "41.0369", @Query("longitude") longitude = "28.985") {
    return this.ai.recommendations(Number(latitude), Number(longitude));
  }

  @Public()
  @Get("facilities/:id/forecast")
  forecast(@Param("id") id: string) {
    return this.ai.forecast(id);
  }

  @Roles("OPERATOR", "ADMIN")
  @Get("operator/insights")
  insights() {
    return this.ai.insights();
  }
}
