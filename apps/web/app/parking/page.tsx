"use client";

import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { AvailabilityBadge } from "@/components/parking-card";
import { Button, Card, ErrorState, Skeleton } from "@/components/ui";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useIdParam } from "@/lib/use-id-param";

function FacilityPage() {
  const params = useIdParam();
  const { data, isLoading, error } = useQuery({
    queryKey: ["parking", params.id],
    queryFn: () => api.facility(params.id) as Promise<Record<string, unknown>>,
  });
  const forecast = useQuery({
    queryKey: ["forecast", params.id],
    queryFn: () => api.forecast(params.id) as Promise<Record<string, number>>,
  });

  if (isLoading) {
    return (
      <AppShell>
        <Skeleton className="h-64" />
      </AppShell>
    );
  }
  if (error || !data) {
    return (
      <AppShell>
        <ErrorState message="This facility could not be loaded." />
      </AppShell>
    );
  }

  const amenities = (data.amenities as { label: string }[]) ?? [];
  const reviews = (data.reviews as { author: string; rating: number; comment: string }[]) ?? [];

  return (
    <AppShell>
      <div className="overflow-hidden rounded-3xl bg-primary p-8 text-white">
        <p className="text-xs uppercase tracking-widest text-white/70">Demonstration site · {String(data.district)}</p>
        <h1 className="mt-2 text-4xl font-semibold">{String(data.name)}</h1>
        <p className="mt-2 text-white/80">{String(data.address)}</p>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-[var(--muted)]">Availability</p>
          <p className="text-2xl font-semibold">
            {String(data.available)} / {String(data.capacity)}
          </p>
          <div className="mt-2">
            <AvailabilityBadge status={String(data.availabilityStatus)} />
          </div>
        </Card>
        <Card>
          <p className="text-sm text-[var(--muted)]">Smart Price from</p>
          <p className="text-2xl font-semibold">{formatMoney(Number(data.baseHourlyRate))}/hr</p>
          <p className="text-xs text-[var(--muted)]">Demand-aware · transparent breakdown at checkout</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--muted)]">AI demand</p>
          <p className="text-2xl font-semibold">{forecast.data?.current ?? "—"}% now</p>
          <p className="text-xs text-[var(--muted)]">
            30m {forecast.data?.["30"]}% · 60m {forecast.data?.["60"]}% · 120m {forecast.data?.["120"]}%
          </p>
        </Card>
      </div>
      <Card className="mt-4">
        <p>{String(data.description)}</p>
        <p className="mt-3 text-sm text-[var(--muted)]">
          {data.covered ? "Covered" : "Outdoor"} · {data.evCharging ? "EV charging" : "No EV"} · Accessible · Height {String(data.heightLimitM)}m
        </p>
        <p className="mt-2 text-sm">Cancellation: {String(data.cancellationPolicy)}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {amenities.map((a) => (
            <span key={a.label} className="rounded-full bg-[#eeeae2] px-3 py-1 text-xs">
              {a.label}
            </span>
          ))}
        </div>
        <Link href={`/book?id=${encodeURIComponent(params.id)}`}>
          <Button className="mt-6">Reserve parking</Button>
        </Link>
      </Card>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {reviews.map((r) => (
          <Card key={r.author}>
            <p className="font-semibold">
              {r.author} · {r.rating}/5
            </p>
            <p className="text-sm text-[var(--muted)]">{r.comment}</p>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}

export default function FacilityPageRoute() {
  return (
    <Suspense fallback={null}>
      <FacilityPage />
    </Suspense>
  );
}
