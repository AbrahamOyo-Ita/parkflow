import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { JwtModule } from "@nestjs/jwt";
import { PrismaModule } from "./prisma.module";
import { HealthController } from "./health.controller";
import { AuthModule } from "./auth/auth.module";
import { ParkingModule } from "./parking/parking.module";
import { BookingsModule } from "./bookings/bookings.module";
import { HardwareModule } from "./hardware/hardware.module";
import { AiModule } from "./ai/ai.module";
import { OperatorModule } from "./operator/operator.module";
import { AdminModule } from "./admin/admin.module";
import { DemoModule } from "./demo/demo.module";
import { RealtimeModule } from "./realtime/realtime.module";
import { VehiclesModule } from "./vehicles/vehicles.module";
import { AnalyticsModule } from "./analytics/analytics.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ["../../.env", ".env"] }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    JwtModule.register({ global: true }),
    PrismaModule,
    RealtimeModule,
    AuthModule,
    ParkingModule,
    BookingsModule,
    VehiclesModule,
    HardwareModule,
    AiModule,
    OperatorModule,
    AdminModule,
    DemoModule,
    AnalyticsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
