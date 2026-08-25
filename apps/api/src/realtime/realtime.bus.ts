import { Server } from "socket.io";

export const realtimeBus = {
  server: undefined as Server | undefined,
  emit(event: string, payload: Record<string, unknown>) {
    this.server?.emit(event, payload);
  },
};
