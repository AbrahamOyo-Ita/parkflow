"use client";

import { Shell } from "@/components/shell";
import { Button, Card } from "@/components/ui";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";

const tones: Record<string, string> = {
  AVAILABLE: "bg-[#143028] text-[#9ddec0]",
  OCCUPIED: "bg-[#3a1e1c] text-[#f0b4ab]",
  RESERVED: "bg-[#3a2e14] text-[#e8c98a]",
  OUT_OF_SERVICE: "bg-[#1d2124] text-[#8a9088]",
};

export default function OccupancyPage() {
  const dash = useQuery({ queryKey: ["operator", "dashboard"], queryFn: () => api.operatorDashboard() as Promise<{ facilities: { id: string; name: string }[] }> });
  const [facilityId, setFacilityId] = useState<string>("");
  const selected = facilityId || dash.data?.facilities[0]?.id;
  const occ = useQuery({
    queryKey: ["occupancy", selected],
    enabled: !!selected,
    refetchInterval: 4000,
    queryFn: () =>
      api.occupancy(selected!) as Promise<{
        led: { displayMessage: string | null };
        zones: { id: string; name: string; spaces: { id: string; displayCode: string; status: string; type: string; bookings: { vehicle: { licensePlate: string } }[] }[] }[];
      }>,
  });
  const space = useMemo(() => occ.data?.zones.flatMap((z) => z.spaces)[0], [occ.data]);
  const [picked, setPicked] = useState<typeof space>();

  return (
    <Shell>
      <h1 className="text-3xl font-semibold">Live occupancy</h1>
      <select className="mt-3 rounded-2xl border border-[var(--border)] bg-[#101418] px-3 py-2" value={selected} onChange={(e) => setFacilityId(e.target.value)}>
        {dash.data?.facilities.map((f) => (
          <option key={f.id} value={f.id}>
            {f.name}
          </option>
        ))}
      </select>
      {occ.data?.led?.displayMessage && (
        <pre className="mt-4 rounded-xl bg-black p-4 font-mono text-lg leading-tight text-[#9cff57]">{occ.data.led.displayMessage}</pre>
      )}
      {occ.data?.zones.map((z) => (
        <section key={z.id} className="mt-6">
          <h2 className="font-semibold">{z.name}</h2>
          <div className="mt-2 grid grid-cols-6 gap-1 sm:grid-cols-10 md:grid-cols-12">
            {z.spaces.map((s) => (
              <button
                key={s.id}
                onClick={() => setPicked(s)}
                className={`rounded px-1 py-2 text-[10px] font-semibold ${tones[s.status] ?? "bg-white"}`}
                aria-label={`${s.displayCode} ${s.status}`}
              >
                {s.displayCode}
              </button>
            ))}
          </div>
        </section>
      ))}
      {picked && (
        <Card className="mt-6">
          <p className="font-semibold">{picked.displayCode}</p>
          <p className="text-sm">Status {picked.status} · type {picked.type}</p>
          <p className="text-sm">Vehicle {picked.bookings[0]?.vehicle.licensePlate ?? "—"}</p>
        </Card>
      )}
    </Shell>
  );
}
