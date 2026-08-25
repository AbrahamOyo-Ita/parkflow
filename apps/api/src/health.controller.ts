import { Controller, Get } from "@nestjs/common";
import { PrismaService } from "./prisma.service";
import { Public } from "./auth/auth.guard";

@Controller()
@Public()
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("health")
  health() {
    return { status: "ok", service: "parkflow-api" };
  }

  @Get("health/ready")
  async ready() {
    await this.prisma.$queryRaw`SELECT 1`;
    return { status: "ready" };
  }
}
