import { describe, expect, it } from "vitest";
import { calculatePrice, demandMultiplier } from "../src/pricing";
import { forecastOccupancy } from "../src/forecast";
import { rankFacilities } from "../src/recommend";
import { assertTransition, availabilityStatus, canTransition } from "../src/booking";

describe("pricing", () => {
  it("applies occupancy bands", () => {
    expect(demandMultiplier(20)).toBe(0.9);
    expect(demandMultiplier(60)).toBe(1);
    expect(demandMultiplier(80)).toBe(1.15);
    expect(demandMultiplier(95)).toBe(1.3);
  });

  it("returns a transparent breakdown", () => {
    const price = calculatePrice({
      baseHourlyRate: 80,
      durationMinutes: 120,
      occupancyPercent: 70,
      startTime: new Date("2026-08-25T10:00:00"),
      weekendMultiplier: 1.1,
      serviceFee: 8,
      peakHours: { start: 17, end: 20 },
    });
    expect(price.baseAmount).toBe(160);
    expect(price.serviceFee).toBe(8);
    expect(price.label).toBe("Smart Price");
    expect(price.totalAmount).toBeGreaterThan(price.baseAmount);
  });
});

describe("forecast", () => {
  it("returns 30/60/120 minute horizons", () => {
    const result = forecastOccupancy(68, [{ hourOfWeek: 10, occupancy: 70 }], new Date("2026-08-25T10:00:00Z"));
    expect(result.current).toBe(68);
    expect(result["30"]).toBeGreaterThanOrEqual(0);
    expect(result["120"]).toBeLessThanOrEqual(100);
  });
});

describe("recommendations", () => {
  it("ranks closer higher-availability sites first and explains", () => {
    const ranked = rankFacilities([
      {
        id: "a",
        name: "Far full",
        distanceKm: 8,
        available: 2,
        capacity: 80,
        hourlyRate: 90,
        forecastOccupancy: 92,
        amenityScore: 0.4,
      },
      {
        id: "b",
        name: "Taksim Smart Park",
        distanceKm: 1.2,
        available: 36,
        capacity: 120,
        hourlyRate: 80,
        forecastOccupancy: 70,
        amenityScore: 0.9,
      },
    ]);
    expect(ranked[0].name).toBe("Taksim Smart Park");
    expect(ranked[0].explanation).toContain("spaces available");
  });
});

describe("booking machine", () => {
  it("allows confirm -> active -> completed", () => {
    expect(canTransition("CONFIRMED", "ACTIVE")).toBe(true);
    expect(canTransition("ACTIVE", "COMPLETED")).toBe(true);
    expect(() => assertTransition("COMPLETED", "ACTIVE")).toThrow();
  });

  it("computes availability bands", () => {
    expect(availabilityStatus(36, 120, true)).toBe("AVAILABLE");
    expect(availabilityStatus(10, 120, true)).toBe("LIMITED");
    expect(availabilityStatus(0, 120, true)).toBe("FULL");
    expect(availabilityStatus(10, 120, false)).toBe("CLOSED");
  });
});
