import { Module } from "@nestjs/common";
import { DemoController } from "./demo.controller";
import { DemoService } from "./demo.service";
import { HardwareModule } from "../hardware/hardware.module";
import { BookingsModule } from "../bookings/bookings.module";
import { ParkingModule } from "../parking/parking.module";

@Module({
  imports: [HardwareModule, BookingsModule, ParkingModule],
  controllers: [DemoController],
  providers: [DemoService],
})
export class DemoModule {}
