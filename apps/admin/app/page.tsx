"use client";

import { Shell } from "@/components/shell";
import { Card, StatCard } from "@/components/ui";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { useQuery } from "@tanstack/react-query";
import { io } from "socket.io-client";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

export default function Dashboard() {
  const qc = useQueryClient();
  const dash = useQuery({
    queryKey: ["operator", "dashboard"],
    queryFn: () =>
      api.operatorDashboard() as Promise<{
        totalCapacity: number;
        occupied: number;
        available: number;
        occupancyPercent: number;
        activeBookings: number;
        todaysReservations: number;
        todaysRevenue: number;
        cancellationRate: number;
        deviceHealth: { online: number; total: number };
        occupancyVsYesterday: number;
        insights: string[];
        facilities: { id: string; name: string }[];
      }>,
  });
  useEffect(() => {
    const socket = io(`${process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:43120"}/realtime`, { transports: ["websocket"] });
    const refresh = () => qc.invalidateQueries({ queryKey: ["operator"] });
    socket.on("occupancy.changed", refresh);
    socket.on("booking.created", refresh);
    socket.on("booking.checked_in", refresh);
    socket.on("booking.checked_out", refresh);
    return () => {
      socket.close();
    };
  }, [qc]);
  const d = dash.data;
  return (
    <Shell>
      <h1 className="text-3xl font-semibold">Network operations</h1>
      <p className="text-sm text-[var(--muted)]">Live view across assigned Istanbul demonstration sites.</p>
      {d && (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Capacity" value={String(d.totalCapacity)} />
            <StatCard label="Occupied" value={String(d.occupied)} hint={`+${d.occupancyVsYesterday}% vs yesterday`} />
            <StatCard label="Available" value={String(d.available)} />
            <StatCard label="Occupancy" value={`${d.occupancyPercent}%`} />
            <StatCard label="Active bookings" value={String(d.activeBookings)} />
            <StatCard label="Today's reservations" value={String(d.todaysReservations)} />
            <StatCard label="Today's revenue" value={formatMoney(d.todaysRevenue)} />
            <StatCard label="Device health" value={`${d.deviceHealth.online}/${d.deviceHealth.total} online`} />
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {d.insights.map((i) => (
              <Card key={i}>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#1a6b75]">AI insight</p>
                <p className="mt-1 text-sm">{i}</p>
              </Card>
            ))}
          </div>
        </>
      )}
    </Shell>
  );
}
