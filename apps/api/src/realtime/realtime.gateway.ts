import { WebSocketGateway, WebSocketServer, OnGatewayInit } from "@nestjs/websockets";
import { Server } from "socket.io";
import { realtimeBus } from "./realtime.bus";

@WebSocketGateway({
  cors: { origin: [process.env.WEB_ORIGIN, process.env.ADMIN_ORIGIN, "http://127.0.0.1:43123", "http://127.0.0.1:43124"], credentials: true },
  namespace: "/realtime",
})
export class RealtimeGateway implements OnGatewayInit {
  @WebSocketServer()
  server: Server;

  afterInit(server: Server) {
    realtimeBus.server = server;
  }
}
