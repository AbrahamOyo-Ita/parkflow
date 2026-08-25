import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { availabilityStatus, haversineKm } from "@parkflow/shared";
import { nearbyQuerySchema } from "@parkflow/validation";

@Injectable()
export class ParkingService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: Record<string, unknown>, origin?: { lat: number; lng: number }) {
    const parsed = nearbyQuerySchema.partial().parse(query);
    const facilities = await this.prisma.parkingFacility.findMany({
      where: { status: "ACTIVE" },
      include: { amenities: true, zones: true },
    });
    const mapped = await Promise.all(facilities.map((f) => this.toCard(f, origin)));
    return mapped.filter((f) => this.matches(f, parsed));
  }

  async nearby(query: Record<string, unknown>) {
    const parsed = nearbyQuerySchema.parse(query);
    return this.list(parsed, { lat: parsed.latitude, lng: parsed.longitude });
  }

  async get(id: string, origin?: { lat: number; lng: number }) {
    const facility = await this.prisma.parkingFacility.findUniqueOrThrow({
      where: { id },
      include: { amenities: true, zones: true, reviews: true, pricingRules: true },
    });
    const card = await this.toCard(facility, origin);
    return { ...card, reviews: facility.reviews, cancellationPolicy: facility.cancellationPolicy, heightLimitM: facility.heightLimitM, zones: facility.zones };
  }

  async availability(id: string) {
    const counts = await this.spaceCounts(id);
    const facility = await this.prisma.parkingFacility.findUniqueOrThrow({ where: { id } });
    return {
      ...counts,
      occupancyPercent: Math.round((counts.occupied / facility.capacity) * 100),
      status: availabilityStatus(counts.available, facility.capacity, true),
    };
  }

  async spaceCounts(facilityId: string) {
    const [available, occupied, reserved, out] = await Promise.all([
      this.prisma.parkingSpace.count({ where: { facilityId, status: "AVAILABLE" } }),
      this.prisma.parkingSpace.count({ where: { facilityId, status: "OCCUPIED" } }),
      this.prisma.parkingSpace.count({ where: { facilityId, status: "RESERVED" } }),
      this.prisma.parkingSpace.count({ where: { facilityId, status: "OUT_OF_SERVICE" } }),
    ]);
    return { available, occupied, reserved, outOfService: out };
  }

  async reservationCapacity(facilityId: string) {
    const now = new Date();
    const [available, holds, confirmed] = await Promise.all([
      this.prisma.parkingSpace.count({ where: { facilityId, status: "AVAILABLE" } }),
      this.prisma.bookingHold.count({ where: { facilityId, expiresAt: { gt: now } } }),
      this.prisma.booking.count({ where: { facilityId, status: { in: ["CONFIRMED", "PENDING_PAYMENT"] } } }),
    ]);
    return available - holds - confirmed;
  }

  private async toCard(facility: Awaited<ReturnType<PrismaService["parkingFacility"]["findMany"]>>[number], origin?: { lat: number; lng: number }) {
    const counts = await this.spaceCounts(facility.id);
    const distanceKm = origin ? haversineKm(origin, { lat: facility.latitude, lng: facility.longitude }) : haversineKm({ lat: 41.0369, lng: 28.985 }, { lat: facility.latitude, lng: facility.longitude });
    const driveMin = Math.max(1, Math.round((distanceKm / 22) * 60));
    return {
      id: facility.id,
      name: facility.name,
      code: facility.code,
      description: facility.description,
      address: facility.address,
      city: facility.city,
      district: facility.district,
      latitude: facility.latitude,
      longitude: facility.longitude,
      timezone: facility.timezone,
      currency: facility.currency,
      capacity: facility.capacity,
      baseHourlyRate: Number(facility.baseHourlyRate),
      rating: Number(facility.rating),
      covered: facility.covered,
      open24h: facility.open24h,
      evCharging: facility.evCharging,
      accessible: facility.accessible,
      openingHours: facility.openingHours,
      heroImageKey: facility.heroImageKey,
      amenities: ((facility as unknown as { amenities?: { key: string; label: string }[] }).amenities) ?? [],
      distanceKm: Math.round(distanceKm * 10) / 10,
      driveMinutes: driveMin,
      available: counts.available,
      occupied: counts.occupied,
      occupancyPercent: Math.round((counts.occupied / facility.capacity) * 100),
      availabilityStatus: availabilityStatus(counts.available, facility.capacity, facility.status === "ACTIVE"),
      demo: true,
    };
  }

  private matches(f: Awaited<ReturnType<ParkingService["toCard"]>>, q: Record<string, unknown>) {
    if (q.q) {
      const needle = String(q.q).toLowerCase();
      const hay = `${f.name} ${f.district} ${f.address} ${f.city}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    if (q.availableNow && f.available <= 0) return false;
    if (q.evCharging && !f.evCharging) return false;
    if (q.covered && !f.covered) return false;
    if (q.accessible && !f.accessible) return false;
    if (q.open24h && !f.open24h) return false;
    if (q.maxPrice && f.baseHourlyRate > Number(q.maxPrice)) return false;
    if (q.minRating && f.rating < Number(q.minRating)) return false;
    if (q.radiusKm && f.distanceKm > Number(q.radiusKm)) return false;
    return true;
  }
}
