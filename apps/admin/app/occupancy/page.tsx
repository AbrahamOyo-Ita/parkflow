"use client";

import { Shell } from "@/components/shell";
import { Card } from "@/components/ui";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

const tones: Record<string, string> = {
  AVAILABLE: "bg-[#143028] text-[#9ddec0]",
  OCCUPIED: "bg-[#3a1e1c] text-[#f0b4ab]",
  RESERVED: "bg-[#3a2e14] text-[#e8c98a]",
  OUT_OF_SERVICE: "bg-[#1d2124] text-[#8a9088]",
};

type Space = {
  id: string;
  displayCode: string;
  status: string;
  type: string;
  bookings: { vehicle: { licensePlate: string } }[];
};

export default function OccupancyPage() {
  const dash = useQuery({
    queryKey: ["operator", "dashboard"],
    queryFn: () => api.operatorDashboard() as Promise<{ facilities: { id: string; name: string }[] }>,
  });
  const [facilityId, setFacilityId] = useState("");
  const facilities = dash.data?.facilities ?? [];

  useEffect(() => {
    if (!facilityId && facilities[0]?.id) setFacilityId(facilities[0].id);
  }, [facilities, facilityId]);

  const selected = facilityId || facilities[0]?.id || "";
  const occ = useQuery({
    queryKey: ["occupancy", selected],
    enabled: !!selected,
    refetchInterval: 4000,
    queryFn: () =>
      api.occupancy(selected) as Promise<{
        led: { displayMessage: string | null } | null;
        zones: { id: string; name: string; spaces: Space[] }[];
      }>,
  });
  const [picked, setPicked] = useState<Space | null>(null);

  const totals = (occ.data?.zones ?? []).reduce(
    (acc, z) => {
      for (const s of z.spaces) {
        acc.total += 1;
        if (s.status === "AVAILABLE") acc.available += 1;
        if (s.status === "OCCUPIED") acc.occupied += 1;
      }
      return acc;
    },
    { total: 0, available: 0, occupied: 0 },
  );

  return (
    <Shell>
      <p className="text-[11px] uppercase tracking-[0.22em] text-[#8fbfb6]">Live floor</p>
      <h1 className="font-display mt-2 text-4xl text-[#ece8df] md:text-5xl">Space grid</h1>
      <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
        Each cell is a parking bay. Green = free, coral = occupied. Click a bay for plate and status. LED signage updates with occupancy.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
          Site
          <select
            className="mt-2 block min-w-[240px] rounded-2xl border border-[var(--border)] bg-[#101418] px-3 py-2.5 text-sm text-[#ece8df]"
            value={selected}
            onChange={(e) => {
              setFacilityId(e.target.value);
              setPicked(null);
            }}
            disabled={!facilities.length}
          >
            {facilities.length === 0 && <option value="">Loading sites…</option>}
            {facilities.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        {totals.total > 0 && (
          <div className="flex gap-4 text-sm text-[var(--muted)]">
            <span>
              Free <strong className="text-[#9ddec0]">{totals.available}</strong>
            </span>
            <span>
              Occupied <strong className="text-[#f0b4ab]">{totals.occupied}</strong>
            </span>
            <span>
              Total <strong className="text-[#ece8df]">{totals.total}</strong>
            </span>
          </div>
        )}
      </div>

      {dash.isError && (
        <Card className="mt-4 border-[#d9897a]/40">
          <p className="text-sm text-[#f0b4ab]">Could not load facilities. Sign in again from /login.</p>
        </Card>
      )}
      {occ.isError && (
        <Card className="mt-4 border-[#d9897a]/40">
          <p className="text-sm text-[#f0b4ab]">Occupancy API failed for this site. Try another facility or Demo desk → Reset.</p>
        </Card>
      )}
      {occ.isLoading && selected && <p className="mt-6 text-sm text-[var(--muted)]">Loading floor plan…</p>}

      {occ.data?.led?.displayMessage && (
        <pre className="mt-6 overflow-x-auto rounded-[22px] bg-black p-5 font-mono text-base leading-tight text-[#9cff57] md:text-lg">
          {occ.data.led.displayMessage}
        </pre>
      )}

      {occ.data?.zones.map((z) => (
        <section key={z.id} className="mt-8">
          <h2 className="text-sm font-medium tracking-tight">
            {z.name}{" "}
            <span className="text-[var(--muted)]">
              · {z.spaces.filter((s) => s.status === "AVAILABLE").length}/{z.spaces.length} free
            </span>
          </h2>
          <div className="mt-3 grid grid-cols-6 gap-1.5 sm:grid-cols-10 md:grid-cols-12">
            {z.spaces.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setPicked(s)}
                className={`rounded-lg px-1 py-2.5 text-[10px] font-semibold transition hover:ring-1 hover:ring-[#c4a574]/50 ${tones[s.status] ?? "bg-[#1d2124] text-[#8a9088]"} ${picked?.id === s.id ? "ring-2 ring-[#c4a574]" : ""}`}
                aria-label={`${s.displayCode} ${s.status}`}
              >
                {s.displayCode}
              </button>
            ))}
          </div>
        </section>
      ))}

      {picked && (
        <Card className="mt-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--muted)]">Selected bay</p>
          <p className="font-display mt-1 text-3xl">{picked.displayCode}</p>
          <p className="mt-2 text-sm">
            Status <strong>{picked.status}</strong> · type {picked.type}
          </p>
          <p className="text-sm text-[var(--muted)]">Vehicle {picked.bookings[0]?.vehicle.licensePlate ?? "—"}</p>
        </Card>
      )}

      {!occ.isLoading && selected && occ.data?.zones.length === 0 && (
        <Card className="mt-6">
          <p className="text-sm text-[var(--muted)]">No zones returned for this site.</p>
        </Card>
      )}
    </Shell>
  );
}
