export type ScoringWeights = {
  distance: number;
  availability: number;
  price: number;
  occupancyForecast: number;
  amenities: number;
};

export const DEFAULT_WEIGHTS: ScoringWeights = {
  distance: 0.3,
  availability: 0.25,
  price: 0.2,
  occupancyForecast: 0.15,
  amenities: 0.1,
};

export type FacilityScoreInput = {
  id: string;
  name: string;
  distanceKm: number;
  available: number;
  capacity: number;
  hourlyRate: number;
  forecastOccupancy: number;
  amenityScore: number;
};

export type RankedFacility = FacilityScoreInput & {
  score: number;
  explanation: string;
};

export function rankFacilities(
  items: FacilityScoreInput[],
  weights: ScoringWeights = DEFAULT_WEIGHTS,
): RankedFacility[] {
  if (items.length === 0) return [];
  const maxDistance = Math.max(...items.map((i) => i.distanceKm), 1);
  const maxPrice = Math.max(...items.map((i) => i.hourlyRate), 1);
  return items
    .map((item) => {
      const distanceScore = 1 - item.distanceKm / maxDistance;
      const availabilityScore = item.capacity === 0 ? 0 : item.available / item.capacity;
      const priceScore = 1 - item.hourlyRate / maxPrice;
      const occupancyScore = 1 - item.forecastOccupancy / 100;
      const score =
        distanceScore * weights.distance +
        availabilityScore * weights.availability +
        priceScore * weights.price +
        occupancyScore * weights.occupancyForecast +
        item.amenityScore * weights.amenities;
      const driveMin = Math.max(1, Math.round((item.distanceKm / 22) * 60));
      const demand =
        item.forecastOccupancy >= 85 ? "high" : item.forecastOccupancy >= 70 ? "moderate-to-high" : "moderate";
      const explanation = `Recommended because it is ${driveMin} minutes from your destination, has ${item.available} spaces available, and demand is expected to remain ${demand}.`;
      return { ...item, score: Math.round(score * 1000) / 1000, explanation };
    })
    .sort((a, b) => b.score - a.score);
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function toRad(n: number): number {
  return (n * Math.PI) / 180;
}
