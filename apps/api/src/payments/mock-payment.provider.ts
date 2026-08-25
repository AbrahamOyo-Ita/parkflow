export interface PaymentProvider {
  authorizePayment(input: { amount: number; currency: string; methodToken: string; simulateFailure?: boolean }): Promise<{ id: string; status: "AUTHORIZED" | "FAILED" }>;
  capturePayment(id: string): Promise<{ id: string; status: "CAPTURED" }>;
  refundPayment(id: string): Promise<{ id: string; status: "REFUNDED" }>;
  getPaymentStatus(id: string): Promise<string>;
}

export class MockPaymentProvider implements PaymentProvider {
  private store = new Map<string, string>();

  async authorizePayment(input: { amount: number; currency: string; methodToken: string; simulateFailure?: boolean }) {
    const id = `pay_${Date.now()}`;
    if (input.simulateFailure || input.methodToken === "fail") {
      this.store.set(id, "FAILED");
      return { id, status: "FAILED" as const };
    }
    this.store.set(id, "AUTHORIZED");
    return { id, status: "AUTHORIZED" as const };
  }

  async capturePayment(id: string) {
    this.store.set(id, "CAPTURED");
    return { id, status: "CAPTURED" as const };
  }

  async refundPayment(id: string) {
    this.store.set(id, "REFUNDED");
    return { id, status: "REFUNDED" as const };
  }

  async getPaymentStatus(id: string) {
    return this.store.get(id) ?? "UNKNOWN";
  }
}
