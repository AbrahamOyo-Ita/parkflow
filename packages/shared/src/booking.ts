import { BookingStatus } from "@parkflow/types";

const allowed: Record<BookingStatus, BookingStatus[]> = {
  HOLD: ["PENDING_PAYMENT", "EXPIRED", "CANCELLED"],
  PENDING_PAYMENT: ["CONFIRMED", "EXPIRED", "CANCELLED"],
  CONFIRMED: ["ACTIVE", "CANCELLED", "NO_SHOW", "EXPIRED"],
  ACTIVE: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
  EXPIRED: [],
  NO_SHOW: [],
};

export function canTransition(from: BookingStatus, to: BookingStatus): boolean {
  return allowed[from]?.includes(to) ?? false;
}

export function assertTransition(from: BookingStatus, to: BookingStatus): void {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid booking transition ${from} -> ${to}`);
  }
}

export function availabilityStatus(available: number, capacity: number, open: boolean) {
  if (!open) return "CLOSED" as const;
  if (available <= 0) return "FULL" as const;
  if (available / capacity <= 0.2) return "LIMITED" as const;
  return "AVAILABLE" as const;
}

export function generateBookingNumber(cityCode = "IST"): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i++) suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `SP-${cityCode}-${suffix}`;
}
