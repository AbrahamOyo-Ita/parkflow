import { Module } from "@nestjs/common";
import { AdminController, SupportController } from "./admin.controller";
import { ParkingModule } from "../parking/parking.module";
import { AiModule } from "../ai/ai.module";
import { HardwareModule } from "../hardware/hardware.module";
import { OperatorService } from "../operator/operator.service";

@Module({
  imports: [ParkingModule, AiModule, HardwareModule],
  controllers: [AdminController, SupportController],
  providers: [OperatorService],
})
export class AdminModule {}
