import { Injectable } from "@nestjs/common";
import { Server } from "socket.io";

@Injectable()
export class RealtimeService {
  private server?: Server;

  attach(server: Server) {
    this.server = server;
  }

  emit(event: string, payload: Record<string, unknown>) {
    this.server?.emit(event, payload);
  }
}
