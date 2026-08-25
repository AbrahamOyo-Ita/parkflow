import { Module } from "@nestjs/common";
import { OperatorController } from "./operator.controller";
import { OperatorService } from "./operator.service";
import { ParkingModule } from "../parking/parking.module";
import { AiModule } from "../ai/ai.module";
import { HardwareModule } from "../hardware/hardware.module";
import { BookingsModule } from "../bookings/bookings.module";

@Module({
  imports: [ParkingModule, AiModule, HardwareModule, BookingsModule],
  controllers: [OperatorController],
  providers: [OperatorService],
})
export class OperatorModule {}
