export type Snapshot = { hourOfWeek: number; occupancy: number };

/**
 * Weighted moving average of historical occupancy for the same hour-of-week,
 * plus a short-horizon trend. No external model required.
 */
export function forecastOccupancy(
  current: number,
  snapshots: Snapshot[],
  now: Date,
  horizons: number[] = [30, 60, 120],
): Record<string, number> {
  const result: Record<string, number> = { current: clamp(current) };
  for (const minutes of horizons) {
    const future = new Date(now.getTime() + minutes * 60_000);
    const hourOfWeek = future.getDay() * 24 + future.getHours();
    const sameHour = snapshots.filter((s) => s.hourOfWeek === hourOfWeek).map((s) => s.occupancy);
    const historical = sameHour.length ? average(sameHour) : current;
    const trend = snapshots.length >= 2 ? snapshots[snapshots.length - 1].occupancy - snapshots[0].occupancy : 0;
    const weighted = current * 0.45 + historical * 0.45 + Math.max(-8, Math.min(8, trend * 0.1));
    result[String(minutes)] = clamp(weighted);
  }
  return result;
}

function average(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function clamp(n: number): number {
  return Math.round(Math.max(0, Math.min(100, n)));
}
