import { describe, expect, it } from "vitest";
import { PrismaClient, Prisma } from "@prisma/client";
import { calculatePrice } from "@parkflow/shared";

const prisma = new PrismaClient();

describe("booking concurrency", () => {
  it("allows only one hold when a single reservation slot remains", async () => {
    const facility = await prisma.parkingFacility.findUniqueOrThrow({ where: { code: "TAKSIM" } });
    const driver = await prisma.user.findUniqueOrThrow({ where: { email: "driver@smartparking.demo" } });
    const vehicle = await prisma.vehicle.findFirstOrThrow({ where: { userId: driver.id } });

    await prisma.bookingHold.deleteMany({ where: { facilityId: facility.id } });
    const available = await prisma.parkingSpace.findMany({ where: { facilityId: facility.id, status: "AVAILABLE" } });
    const keep = available[0];
    await prisma.parkingSpace.updateMany({
      where: { facilityId: facility.id, status: "AVAILABLE", id: { not: keep.id } },
      data: { status: "OCCUPIED" },
    });
    await prisma.booking.deleteMany({ where: { facilityId: facility.id, status: { in: ["CONFIRMED", "PENDING_PAYMENT"] } } });

    const start = new Date(Date.now() + 3600_000);
    async function tryHold() {
      return prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM "ParkingFacility" WHERE id = ${facility.id} FOR UPDATE`;
        const free = await tx.parkingSpace.count({ where: { facilityId: facility.id, status: "AVAILABLE" } });
        const holds = await tx.bookingHold.count({ where: { facilityId: facility.id, expiresAt: { gt: new Date() } } });
        const confirmed = await tx.booking.count({
          where: { facilityId: facility.id, status: { in: ["CONFIRMED", "PENDING_PAYMENT"] } },
        });
        if (free - holds - confirmed <= 0) {
          throw new Error("PARKING_NO_LONGER_AVAILABLE");
        }
        return tx.bookingHold.create({
          data: {
            facilityId: facility.id,
            userId: driver.id,
            vehicleId: vehicle.id,
            startTime: start,
            expectedEndTime: new Date(start.getTime() + 7200_000),
            expiresAt: new Date(Date.now() + 300_000),
            baseAmount: 160,
            dynamicAdjustment: 0,
            serviceFee: 8,
            totalAmount: 168,
            demandMultiplier: 1,
          },
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    }

    const results = await Promise.allSettled([tryHold(), tryHold()]);
    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");
    expect(fulfilled.length).toBe(1);
    expect(rejected.length).toBe(1);

    await prisma.bookingHold.deleteMany({ where: { facilityId: facility.id } });
    await prisma.parkingSpace.updateMany({
      where: { facilityId: facility.id, id: { in: available.map((s) => s.id) } },
      data: { status: "AVAILABLE" },
    });
  }, 30_000);
});

describe("authorization boundaries", () => {
  it("keeps demo roles distinct", async () => {
    const users = await prisma.user.findMany({ where: { email: { endsWith: "@smartparking.demo" } } });
    const roles = Object.fromEntries(users.map((u) => [u.email, u.role]));
    expect(roles["driver@smartparking.demo"]).toBe("DRIVER");
    expect(roles["operator@smartparking.demo"]).toBe("OPERATOR");
    expect(roles["admin@smartparking.demo"]).toBe("ADMIN");
    expect(roles["support@smartparking.demo"]).toBe("SUPPORT");
  });
});

describe("pricing quote", () => {
  it("uses Smart Price bands", () => {
    const quote = calculatePrice({
      baseHourlyRate: 80,
      durationMinutes: 120,
      occupancyPercent: 70,
      startTime: new Date("2026-08-25T11:00:00"),
      weekendMultiplier: 1,
      serviceFee: 8,
      peakHours: { start: 17, end: 20 },
    });
    expect(quote.baseAmount).toBe(160);
    expect(quote.totalAmount).toBe(168);
  });
});
