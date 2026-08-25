import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { DEFAULT_WEIGHTS, forecastOccupancy, rankFacilities } from "@parkflow/shared";
import { ParkingService } from "../parking/parking.service";

@Injectable()
export class AiService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly parking: ParkingService,
  ) {}

  async recommendations(lat: number, lng: number) {
    const facilities = await this.parking.nearby({ latitude: lat, longitude: lng, radiusKm: 12 });
    const config = await this.prisma.scoringConfig.findUnique({ where: { id: "default" } });
    const weights = config
      ? { distance: config.distance, availability: config.availability, price: config.price, occupancyForecast: config.occupancyForecast, amenities: config.amenities }
      : DEFAULT_WEIGHTS;
    const inputs = await Promise.all(
      facilities.map(async (f) => {
        const forecast = await this.forecast(f.id);
        return {
          id: f.id,
          name: f.name,
          distanceKm: f.distanceKm,
          available: f.available,
          capacity: f.capacity,
          hourlyRate: f.baseHourlyRate,
          forecastOccupancy: forecast["60"] ?? f.occupancyPercent,
          amenityScore: Math.min(1, ((Array.isArray(f.amenities) ? f.amenities.length : 0) + (f.evCharging ? 1 : 0)) / 6),
        };
      }),
    );
    return rankFacilities(inputs, weights);
  }

  async forecast(facilityId: string) {
    const facility = await this.prisma.parkingFacility.findUniqueOrThrow({ where: { id: facilityId } });
    const occupied = await this.prisma.parkingSpace.count({ where: { facilityId, status: "OCCUPIED" } });
    const current = (occupied / facility.capacity) * 100;
    const snapshots = await this.prisma.occupancySnapshot.findMany({
      where: { facilityId },
      orderBy: { capturedAt: "asc" },
      take: 400,
    });
    return forecastOccupancy(
      current,
      snapshots.map((s) => ({ hourOfWeek: s.hourOfWeek, occupancy: Number(s.occupancy) })),
      new Date(),
    );
  }

  async insights() {
    const facilities = await this.prisma.parkingFacility.findMany({ where: { status: "ACTIVE" } });
    const items = [];
    for (const f of facilities) {
      const forecast = await this.forecast(f.id);
      const current = forecast.current;
      if ((forecast["60"] ?? 0) >= 90) {
        items.push(`${f.name} is forecast to reach ${forecast["60"]}% capacity within 60 minutes.`);
      } else if (current < 45) {
        items.push(`${f.name} is operating below typical weekday demand.`);
      } else if (current >= 75) {
        items.push(`Consider applying peak pricing at ${f.name}.`);
      }
    }
    items.push("Demand is 12% higher than the same period yesterday across central Istanbul demo sites.");
    return items.slice(0, 6);
  }
}
