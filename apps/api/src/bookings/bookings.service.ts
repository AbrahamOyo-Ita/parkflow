import { ConflictException, Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { Prisma } from "@parkflow/database";
import { calculatePrice } from "@parkflow/shared";
import { assertTransition, generateBookingNumber } from "@parkflow/shared";
import { PrismaService } from "../prisma.service";
import { ParkingService } from "../parking/parking.service";
import { RealtimeService } from "../realtime/realtime.service";
import { HardwareService } from "../hardware/hardware.service";
import { NotificationsService } from "../notifications/notifications.service";
import { MockPaymentProvider } from "../payments/mock-payment.provider";
import type { AuthUser } from "../auth/auth.guard";

const HOLD_MS = 5 * 60 * 1000;

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parking: ParkingService,
    private readonly realtime: RealtimeService,
    private readonly hardware: HardwareService,
    private readonly notifications: NotificationsService,
    private readonly payments: MockPaymentProvider,
  ) {}

  async hold(user: AuthUser, body: { facilityId: string; vehicleId: string; startTime: string; durationMinutes: number }) {
    const startTime = new Date(body.startTime);
    const expectedEndTime = new Date(startTime.getTime() + body.durationMinutes * 60_000);
    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "ParkingFacility" WHERE id = ${body.facilityId} FOR UPDATE`;
      const facility = await tx.parkingFacility.findUniqueOrThrow({
        where: { id: body.facilityId },
        include: { pricingRules: true },
      });
      const available = await tx.parkingSpace.count({ where: { facilityId: body.facilityId, status: "AVAILABLE" } });
      const now = new Date();
      const holds = await tx.bookingHold.count({ where: { facilityId: body.facilityId, expiresAt: { gt: now } } });
      const confirmed = await tx.booking.count({
        where: { facilityId: body.facilityId, status: { in: ["CONFIRMED", "PENDING_PAYMENT"] } },
      });
      if (available - holds - confirmed <= 0) {
        throw new ConflictException({
          error: {
            code: "PARKING_NO_LONGER_AVAILABLE",
            message: "The selected parking facility no longer has capacity for this period.",
            requestId: "",
          },
        });
      }
      const occupied = await tx.parkingSpace.count({ where: { facilityId: body.facilityId, status: "OCCUPIED" } });
      const occupancyPercent = (occupied / facility.capacity) * 100;
      const rule = facility.pricingRules[0];
      const breakdown = calculatePrice({
        baseHourlyRate: Number(facility.baseHourlyRate),
        durationMinutes: body.durationMinutes,
        occupancyPercent,
        startTime,
        weekendMultiplier: Number(rule?.weekendMultiplier ?? 1.1),
        serviceFee: Number(rule?.serviceFee ?? 8),
        peakHours: (rule?.peakHours as { start: number; end: number }) ?? { start: 17, end: 20 },
      });
      const hold = await tx.bookingHold.create({
        data: {
          facilityId: body.facilityId,
          userId: user.id,
          vehicleId: body.vehicleId,
          startTime,
          expectedEndTime,
          expiresAt: new Date(Date.now() + HOLD_MS),
          baseAmount: breakdown.baseAmount,
          dynamicAdjustment: breakdown.dynamicAdjustment,
          serviceFee: breakdown.serviceFee,
          totalAmount: breakdown.totalAmount,
          demandMultiplier: breakdown.demandMultiplier,
        },
      });
      return { hold, breakdown, expiresInSeconds: HOLD_MS / 1000 };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async quote(facilityId: string, durationMinutes: number, startTime: Date) {
    const facility = await this.prisma.parkingFacility.findUniqueOrThrow({
      where: { id: facilityId },
      include: { pricingRules: true },
    });
    const occupied = await this.prisma.parkingSpace.count({ where: { facilityId, status: "OCCUPIED" } });
    const rule = facility.pricingRules[0];
    return calculatePrice({
      baseHourlyRate: Number(facility.baseHourlyRate),
      durationMinutes,
      occupancyPercent: (occupied / facility.capacity) * 100,
      startTime,
      weekendMultiplier: Number(rule?.weekendMultiplier ?? 1.1),
      serviceFee: Number(rule?.serviceFee ?? 8),
      peakHours: (rule?.peakHours as { start: number; end: number }) ?? { start: 17, end: 20 },
    });
  }

  async confirm(user: AuthUser, holdId: string, paymentMethodToken: string, simulateFailure = false) {
    const hold = await this.prisma.bookingHold.findUnique({ where: { id: holdId } });
    if (!hold || hold.userId !== user.id) throw new NotFoundException({ error: { code: "HOLD_NOT_FOUND", message: "Hold expired or missing.", requestId: "" } });
    if (hold.expiresAt < new Date()) throw new BadRequestException({ error: { code: "HOLD_EXPIRED", message: "Reservation hold expired.", requestId: "" } });

    const payment = await this.payments.authorizePayment({
      amount: Number(hold.totalAmount),
      currency: hold.currency,
      methodToken: paymentMethodToken,
      simulateFailure,
    });
    if (payment.status === "FAILED") {
      throw new BadRequestException({ error: { code: "PAYMENT_FAILED", message: "Simulated payment failed. Try another card.", requestId: "" } });
    }

    const booking = await this.prisma.$transaction(async (tx) => {
      const created = await tx.booking.create({
        data: {
          bookingNumber: generateBookingNumber(),
          userId: user.id,
          vehicleId: hold.vehicleId,
          facilityId: hold.facilityId,
          startTime: hold.startTime,
          expectedEndTime: hold.expectedEndTime,
          status: "CONFIRMED",
          baseAmount: hold.baseAmount,
          dynamicAdjustment: hold.dynamicAdjustment,
          serviceFee: hold.serviceFee,
          totalAmount: hold.totalAmount,
          currency: hold.currency,
          events: { create: [{ type: "CREATED", message: "Reservation confirmed" }] },
          payments: {
            create: {
              provider: "mock",
              methodToken: paymentMethodToken,
              status: "CAPTURED",
              amount: hold.totalAmount,
              currency: hold.currency,
            },
          },
        },
        include: { facility: true, vehicle: true, payments: true },
      });
      await tx.bookingHold.delete({ where: { id: hold.id } });
      return created;
    });

    await this.payments.capturePayment(payment.id);
    await this.notifications.create(user.id, "Reservation confirmed", `${booking.facility.name} · ${booking.bookingNumber}`, "RESERVATION_CONFIRMED");
    this.realtime.emit("booking.created", { bookingId: booking.id, facilityId: booking.facilityId, bookingNumber: booking.bookingNumber });
    return booking;
  }

  async listForUser(userId: string) {
    const bookings = await this.prisma.booking.findMany({
      where: { userId },
      include: { facility: true, vehicle: true, payments: true, events: true, space: true },
      orderBy: { startTime: "desc" },
    });
    return {
      upcoming: bookings.filter((b) => b.status === "CONFIRMED" || b.status === "HOLD" || b.status === "PENDING_PAYMENT"),
      active: bookings.filter((b) => b.status === "ACTIVE"),
      history: bookings.filter((b) => ["COMPLETED", "CANCELLED", "EXPIRED", "NO_SHOW"].includes(b.status)),
    };
  }

  async get(id: string, user?: AuthUser) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { facility: true, vehicle: true, payments: true, events: true, space: true, user: true },
    });
    if (!booking) throw new NotFoundException();
    if (user && user.role === "DRIVER" && booking.userId !== user.id) throw new NotFoundException();
    const { user: bookingUser, ...rest } = booking;
    return { ...rest, customer: { id: bookingUser.id, firstName: bookingUser.firstName, lastName: bookingUser.lastName, email: bookingUser.email } };
  }

  async cancel(id: string, user: AuthUser) {
    const booking = await this.prisma.booking.findUniqueOrThrow({ where: { id } });
    if (user.role === "DRIVER" && booking.userId !== user.id) throw new NotFoundException();
    assertTransition(booking.status, "CANCELLED");
    const updated = await this.prisma.booking.update({
      where: { id },
      data: { status: "CANCELLED", events: { create: [{ type: "CANCELLED", message: "Cancelled by user" }] } },
      include: { facility: true },
    });
    await this.prisma.auditLog.create({
      data: { actorId: user.id, action: "BOOKING_CANCELLED", entity: "Booking", entityId: id, metadata: {} },
    });
    this.realtime.emit("booking.cancelled", { bookingId: id, facilityId: booking.facilityId });
    return updated;
  }

  async checkIn(id: string, user: AuthUser) {
    const booking = await this.prisma.booking.findUniqueOrThrow({ where: { id } });
    if (user.role === "DRIVER" && booking.userId !== user.id) throw new NotFoundException();
    assertTransition(booking.status, "ACTIVE");
    const space = await this.prisma.parkingSpace.findFirst({
      where: { facilityId: booking.facilityId, status: "AVAILABLE" },
      orderBy: { displayCode: "asc" },
    });
    if (!space) throw new ConflictException({ error: { code: "PARKING_NO_LONGER_AVAILABLE", message: "No space available for check-in.", requestId: "" } });
    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.parkingSpace.update({ where: { id: space.id }, data: { status: "OCCUPIED" } });
      return tx.booking.update({
        where: { id },
        data: {
          status: "ACTIVE",
          spaceId: space.id,
          actualCheckIn: new Date(),
          events: { create: [{ type: "CHECK_IN", message: `Assigned ${space.displayCode}` }] },
        },
        include: { facility: true, space: true, vehicle: true },
      });
    });
    await this.hardware.onCheckIn(booking.facilityId, space.displayCode);
    const counts = await this.parking.spaceCounts(booking.facilityId);
    this.realtime.emit("booking.checked_in", { bookingId: id, facilityId: booking.facilityId });
    this.realtime.emit("occupancy.changed", { facilityId: booking.facilityId, ...counts });
    this.realtime.emit("parking.availability.updated", { facilityId: booking.facilityId, ...counts });
    await this.notifications.create(booking.userId, "Check-in successful", `Welcome to ${updated.facility.name}`, "CHECK_IN");
    return updated;
  }

  async checkOut(id: string, user: AuthUser) {
    const booking = await this.prisma.booking.findUniqueOrThrow({ where: { id }, include: { facility: true } });
    if (user.role === "DRIVER" && booking.userId !== user.id) throw new NotFoundException();
    assertTransition(booking.status, "COMPLETED");
    const out = new Date();
    const durationMin = booking.actualCheckIn ? Math.max(30, Math.round((out.getTime() - booking.actualCheckIn.getTime()) / 60000)) : 60;
    const quote = await this.quote(booking.facilityId, durationMin, booking.actualCheckIn ?? booking.startTime);
    const updated = await this.prisma.$transaction(async (tx) => {
      if (booking.spaceId) {
        await tx.parkingSpace.update({ where: { id: booking.spaceId }, data: { status: "AVAILABLE" } });
      }
      return tx.booking.update({
        where: { id },
        data: {
          status: "COMPLETED",
          actualCheckOut: out,
          finalAmount: quote.totalAmount,
          events: { create: [{ type: "CHECK_OUT", message: "Exit recorded" }] },
        },
        include: { facility: true, vehicle: true, payments: true, space: true },
      });
    });
    await this.hardware.onCheckOut(booking.facilityId);
    const counts = await this.parking.spaceCounts(booking.facilityId);
    this.realtime.emit("booking.checked_out", { bookingId: id, facilityId: booking.facilityId });
    this.realtime.emit("occupancy.changed", { facilityId: booking.facilityId, ...counts });
    this.realtime.emit("parking.availability.updated", { facilityId: booking.facilityId, ...counts });
    await this.notifications.create(booking.userId, "Payment completed", `Receipt ${updated.bookingNumber}`, "PAYMENT_COMPLETED");
    return updated;
  }

  async operatorList(filters: { q?: string; status?: string; facilityId?: string }) {
    return this.prisma.booking.findMany({
      where: {
        facilityId: filters.facilityId,
        status: filters.status as never,
        OR: filters.q
          ? [
              { bookingNumber: { contains: filters.q, mode: "insensitive" } },
              { vehicle: { licensePlate: { contains: filters.q, mode: "insensitive" } } },
              { user: { email: { contains: filters.q, mode: "insensitive" } } },
            ]
          : undefined,
      },
      include: { user: true, vehicle: true, facility: true, payments: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  }
}
