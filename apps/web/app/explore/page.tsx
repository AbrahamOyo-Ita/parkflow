"use client";

import { AppShell } from "@/components/app-shell";
import { ParkingCard, type FacilityCardData } from "@/components/parking-card";
import { ParkingMapDynamic } from "@/components/parking-map-dynamic";
import { Button, ErrorState, Skeleton } from "@/components/ui";
import { TextField } from "@/components/fields";
import { api, parkingKeys } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";

const TAKSIM = { lat: 41.0369, lng: 28.985 };

export default function ExplorePage() {
  const [q, setQ] = useState("");
  const [availableNow, setAvailableNow] = useState(false);
  const [ev, setEv] = useState(false);
  const [covered, setCovered] = useState(false);

  const query = useMemo(() => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (availableNow) p.set("availableNow", "true");
    if (ev) p.set("evCharging", "true");
    if (covered) p.set("covered", "true");
    return `?${p.toString()}`;
  }, [q, availableNow, ev, covered]);

  const facilities = useQuery({
    queryKey: parkingKeys.list(query),
    queryFn: () => api.facilities(query) as Promise<(FacilityCardData & { latitude: number; longitude: number; code: string })[]>,
  });
  const recs = useQuery({
    queryKey: parkingKeys.recs(TAKSIM.lat, TAKSIM.lng),
    queryFn: () => api.recommendations(TAKSIM.lat, TAKSIM.lng) as Promise<{ id: string; explanation: string; name: string }[]>,
  });

  const top = recs.data?.[0];
  const mapped = (facilities.data ?? []).map((f) => ({ ...f, recommended: f.id === top?.id }));

  return (
    <AppShell>
      <header className="mb-6">
        <p className="text-sm text-[var(--muted)]">Current area · Taksim, Istanbul (demo origin)</p>
        <h2 className="text-3xl font-semibold">Where are you going?</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Type Taksim, open the recommended site, Reserve parking.{" "}
          <a href="/" className="font-semibold text-primary">
            Full how-to
          </a>
          {" · "}
          <a href="/m" className="font-semibold text-primary">
            Phone preview
          </a>
        </p>
        <form className="mt-4 flex flex-col gap-3 md:flex-row md:items-end" onSubmit={(e) => e.preventDefault()}>
          <TextField
            className="flex-1"
            tone="light"
            aria-label="Search parking"
            placeholder="Where are you going?"
            value={q}
            onChange={setQ}
          />
          <Button type="button" variant="outline" onClick={() => setAvailableNow((v) => !v)}>
            {availableNow ? "Available now ✓" : "Available now"}
          </Button>
          <Button type="button" variant="outline" onClick={() => setEv((v) => !v)}>
            {ev ? "EV ✓" : "EV charging"}
          </Button>
          <Button type="button" variant="outline" onClick={() => setCovered((v) => !v)}>
            {covered ? "Covered ✓" : "Covered"}
          </Button>
        </form>
      </header>
      {top && (
        <div className="mb-6 rounded-2xl border border-[#cfe3e6] bg-[#eef7f8] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#1a6b75]">AI recommendation</p>
          <p className="mt-1 text-sm">{top.explanation}</p>
        </div>
      )}
      <div className="mb-6 h-[360px] overflow-hidden rounded-2xl border border-[var(--border)]">
        {mapped.length > 0 ? <ParkingMapDynamic facilities={mapped} /> : <Skeleton className="h-full" />}
      </div>
      {facilities.isError && <ErrorState message="Parking data could not be loaded. Availability is not shown from cache." />}
      {facilities.isLoading && (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {mapped.map((f) => (
          <ParkingCard key={f.id} facility={f} />
        ))}
      </div>
      {facilities.data?.length === 0 && <p className="mt-6 text-sm text-[var(--muted)]">No facilities match those filters.</p>}
    </AppShell>
  );
}
