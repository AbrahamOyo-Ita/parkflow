import { Module, forwardRef } from "@nestjs/common";
import { BookingsController, PricingController } from "./bookings.controller";
import { BookingsService } from "./bookings.service";
import { ParkingModule } from "../parking/parking.module";
import { HardwareModule } from "../hardware/hardware.module";
import { NotificationsModule } from "../notifications/notifications.module";
import { PaymentsModule } from "../payments/payments.module";

@Module({
  imports: [ParkingModule, forwardRef(() => HardwareModule), NotificationsModule, PaymentsModule],
  controllers: [BookingsController, PricingController],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}
