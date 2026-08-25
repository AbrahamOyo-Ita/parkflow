import { WebSocketGateway, WebSocketServer, OnGatewayInit } from "@nestjs/websockets";
import { Server } from "socket.io";
import { RealtimeService } from "./realtime.service";

@WebSocketGateway({
  cors: { origin: [process.env.WEB_ORIGIN, process.env.ADMIN_ORIGIN, "http://127.0.0.1:43123", "http://127.0.0.1:43124"], credentials: true },
  namespace: "/realtime",
})
export class RealtimeGateway implements OnGatewayInit {
  @WebSocketServer()
  server: Server;

  constructor(private readonly realtime: RealtimeService) {}

  afterInit(server: Server) {
    this.realtime.attach(server);
  }
}
