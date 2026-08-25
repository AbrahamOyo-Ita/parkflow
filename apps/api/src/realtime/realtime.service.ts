import { Injectable } from "@nestjs/common";
import { realtimeBus } from "./realtime.bus";

@Injectable()
export class RealtimeService {
  emit(event: string, payload: Record<string, unknown>) {
    realtimeBus.emit(event, payload);
  }
}
