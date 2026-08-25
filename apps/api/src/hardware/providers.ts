export type HardwareCommandResult = { ok: boolean; message: string };

export interface BarrierProvider {
  openBarrier(deviceId: string): Promise<HardwareCommandResult>;
  closeBarrier(deviceId: string): Promise<HardwareCommandResult>;
  getStatus(deviceId: string): Promise<{ status: string }>;
}

export interface OccupancySensorProvider {
  getStatus(deviceId: string): Promise<{ status: string }>;
  processEvent(event: { deviceId: string; eventType: string }): Promise<void>;
}

export interface DisplayProvider {
  updateMessage(deviceId: string, message: string): Promise<void>;
}

export class MockBarrierProvider implements BarrierProvider {
  private state = new Map<string, string>();
  async openBarrier(deviceId: string) {
    this.state.set(deviceId, "OPEN");
    return { ok: true, message: `Barrier ${deviceId} OPEN` };
  }
  async closeBarrier(deviceId: string) {
    this.state.set(deviceId, "CLOSED");
    return { ok: true, message: `Barrier ${deviceId} CLOSED` };
  }
  async getStatus(deviceId: string) {
    return { status: this.state.get(deviceId) ?? "CLOSED" };
  }
}

export class MockDisplayProvider implements DisplayProvider {
  async updateMessage(_deviceId: string, _message: string) {
    return;
  }
}

export class MockSensorProvider implements OccupancySensorProvider {
  async getStatus() {
    return { status: "ONLINE" };
  }
  async processEvent(_event: { deviceId: string; eventType: string }) {
    return;
  }
}
