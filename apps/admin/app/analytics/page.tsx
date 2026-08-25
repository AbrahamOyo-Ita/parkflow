"use client";

import { Shell } from "@/components/shell";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart, Bar } from "recharts";

export default function AnalyticsPage() {
  const data = useQuery({
    queryKey: ["analytics"],
    queryFn: () =>
      api.analytics() as Promise<{
        occupancy: { t: string; v: number }[];
        peakHours: { hour: number; occupancy: number }[];
        revenue: { t: string; v: number }[];
      }>,
  });
  const occ = (data.data?.occupancy ?? []).slice(-48).map((p) => ({ t: new Date(p.t).getHours() + ":00", v: p.v }));
  return (
    <Shell>
      <h1 className="text-3xl font-semibold">Analytics</h1>
      <p className="text-sm text-[var(--muted)]">Seeded occupancy snapshots — deterministic, not random on refresh.</p>
      <div className="mt-6 h-72 rounded-2xl border border-[var(--border)] bg-white p-4">
        <p className="text-sm font-medium">Occupancy over time</p>
        <ResponsiveContainer width="100%" height="90%">
          <LineChart data={occ}>
            <XAxis dataKey="t" hide />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Line type="monotone" dataKey="v" stroke="#0e3a45" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-6 h-72 rounded-2xl border border-[var(--border)] bg-white p-4">
        <p className="text-sm font-medium">Peak hours (avg occupancy)</p>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={data.data?.peakHours ?? []}>
            <XAxis dataKey="hour" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="occupancy" fill="#1a6b75" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Shell>
  );
}
