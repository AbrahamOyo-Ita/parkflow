"use client";

import { Badge } from "./ui";
import { formatMoney } from "@/lib/format";
import Link from "next/link";

export type FacilityCardData = {
  id: string;
  name: string;
  address: string;
  district: string;
  distanceKm: number;
  driveMinutes: number;
  available: number;
  capacity: number;
  baseHourlyRate: number;
  rating: number;
  evCharging: boolean;
  covered: boolean;
  open24h: boolean;
  availabilityStatus: string;
  recommended?: boolean;
};

export function AvailabilityBadge({ status }: { status: string }) {
  const tone = status === "AVAILABLE" ? "ok" : status === "LIMITED" ? "warn" : status === "FULL" || status === "CLOSED" ? "bad" : "neutral";
  return <Badge tone={tone as "ok"}>{status}</Badge>;
}

export function ParkingCard({ facility }: { facility: FacilityCardData }) {
  return (
    <Link href={`/parking?id=${encodeURIComponent(facility.id)}`} className="block">
      <article className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm transition hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-[var(--muted)]">{facility.district} · demo site</p>
            <h3 className="text-lg font-semibold">{facility.name}</h3>
            <p className="text-sm text-[var(--muted)]">{facility.address}</p>
          </div>
          <AvailabilityBadge status={facility.availabilityStatus} />
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
          <div>
            <dt className="text-[var(--muted)]">Available</dt>
            <dd className="font-semibold">
              {facility.available}/{facility.capacity}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--muted)]">Smart Price</dt>
            <dd className="font-semibold">{formatMoney(facility.baseHourlyRate)}/hr</dd>
          </div>
          <div>
            <dt className="text-[var(--muted)]">Drive</dt>
            <dd className="font-semibold">{facility.driveMinutes} min · {facility.distanceKm} km</dd>
          </div>
          <div>
            <dt className="text-[var(--muted)]">Rating</dt>
            <dd className="font-semibold">{facility.rating.toFixed(1)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-[var(--muted)]">
          {facility.covered ? "Covered" : "Outdoor"} · {facility.evCharging ? "EV charging" : "No EV"} · {facility.open24h ? "24 hours" : "Limited hours"}
        </p>
        {facility.recommended && <p className="mt-2 text-xs font-semibold text-[#1a6b75]">AI recommended for this destination</p>}
        <span className="mt-4 inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white">View &amp; book</span>
      </article>
    </Link>
  );
}
