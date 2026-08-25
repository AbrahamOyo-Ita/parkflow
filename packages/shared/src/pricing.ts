import type { PriceBreakdown } from "@parkflow/types";

export type PricingInput = {
  baseHourlyRate: number;
  durationMinutes: number;
  occupancyPercent: number;
  startTime: Date;
  weekendMultiplier: number;
  serviceFee: number;
  peakHours: { start: number; end: number };
  eventPeriod?: boolean;
};

/** Occupancy demand bands used for investor-explainable Smart Price. */
export function demandMultiplier(occupancyPercent: number): number {
  if (occupancyPercent < 50) return 0.9;
  if (occupancyPercent < 75) return 1.0;
  if (occupancyPercent < 90) return 1.15;
  return 1.3;
}

export function calculatePrice(input: PricingInput): PriceBreakdown {
  const hours = Math.max(0.5, input.durationMinutes / 60);
  const baseAmount = round2(input.baseHourlyRate * hours);
  let multiplier = demandMultiplier(input.occupancyPercent);
  const hour = input.startTime.getHours();
  if (hour >= input.peakHours.start && hour < input.peakHours.end) {
    multiplier += 0.05;
  }
  if (isWeekend(input.startTime)) {
    multiplier *= input.weekendMultiplier;
  }
  if (input.eventPeriod) {
    multiplier += 0.08;
  }
  const dynamicAdjustment = round2(baseAmount * (multiplier - 1));
  const totalAmount = round2(baseAmount + dynamicAdjustment + input.serviceFee);
  return {
    baseAmount,
    dynamicAdjustment,
    serviceFee: input.serviceFee,
    totalAmount,
    currency: "TRY",
    demandMultiplier: round2(multiplier),
    label: "Smart Price",
  };
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}
