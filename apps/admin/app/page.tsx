"use client";

import { Shell } from "@/components/shell";
import { OccupancyRing } from "@/components/occupancy-ring";
import { api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Dash = {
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
  revenueVsYesterday?: number;
  insights: string[];
  facilities: { id: string; name: string; code?: string }[];
};

type Site = {
  id: string;
  name: string;
  district: string;
  available: number;
  capacity: number;
  occupancyPercent: number;
  baseHourlyRate: number;
  availabilityStatus: string;
};

type BookingRow = {
  id: string;
  bookingNumber: string;
  status: string;
  totalAmount: number;
  startTime: string;
  user: { email: string };
  facility: { name: string };
};

function IstanbulClock() {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const tick = () => {
      setNow(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Europe/Istanbul",
          weekday: "short",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }).format(new Date()),
      );
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return <span className="tabular text-[#ece8df]">{now || "—"}</span>;
}

export default function Dashboard() {
  const dash = useQuery({
    queryKey: ["operator", "dashboard"],
    refetchInterval: 4000,
    queryFn: () => api.operatorDashboard() as Promise<Dash>,
  });
  const sites = useQuery({
    queryKey: ["parking", "list"],
    refetchInterval: 4000,
    queryFn: () => api.facilities() as Promise<Site[]>,
  });
  const analytics = useQuery({
    queryKey: ["analytics"],
    queryFn: () => api.analytics() as Promise<{ occupancy: { t: string; v: number }[] }>,
  });
  const bookings = useQuery({
    queryKey: ["operator", "bookings", "dash"],
    queryFn: () => api.operatorBookings("") as Promise<BookingRow[]>,
  });

  const chart = useMemo(
    () =>
      (analytics.data?.occupancy ?? []).slice(-36).map((p) => ({
        t: new Date(p.t).toLocaleTimeString("en-GB", { hour: "2-digit", timeZone: "Europe/Istanbul" }),
        v: p.v,
      })),
    [analytics.data],
  );

  const d = dash.data;
  const recent = (bookings.data ?? []).slice(0, 5);

  return (
    <Shell>
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#8fbfb6]">ParkFlow · demonstration network</p>
          <h1 className="font-display mt-2 text-4xl text-[#ece8df] md:text-[52px] md:leading-[0.95]">Istanbul command</h1>
          <p className="mt-3 max-w-xl text-sm text-[var(--muted)]">
            Five connected sites. Live occupancy, reservations, and hardware in one operational picture — not a generic admin grid.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white/3 px-3 py-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#8fbfa0] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#8fbfa0]" />
            </span>
            Live feed
          </span>
          <span className="rounded-full border border-[var(--border)] px-3 py-1.5">
            Europe/Istanbul · <IstanbulClock />
          </span>
        </div>
      </header>

      <aside className="mt-6 rounded-[24px] border border-[#c4a574]/30 bg-[#16120e] p-5 text-sm leading-relaxed text-[#d5d1c8]">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#c4a574]">How to use this portal</p>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          <li>This screen is the <strong>operator command center</strong> — occupancy, revenue, and Istanbul sites.</li>
          <li>Open a second tab with the <strong>driver app</strong>, sign in as driver@smartparking.demo / ParkFlow!2026, reserve Taksim.</li>
          <li>Come back here: new reservations appear under Latest movements (refreshes every 4 seconds).</li>
          <li>Use the left menu: Live floor (space grid + LED), Hardware (barrier/LED simulator), Demo desk (reset data).</li>
        </ol>
      </aside>

      {dash.isError && (
        <p className="mt-4 rounded-2xl border border-[#d9897a]/40 bg-[#3a1e1c] p-4 text-sm text-[#f0b4ab]">
          Could not load live data. Refresh the page. If this preview was open overnight, sign in again on /login.
        </p>
      )}

      {!d && !dash.isError && (
        <div className="mt-8 grid animate-pulse gap-4 lg:grid-cols-12">
          <div className="h-80 rounded-[28px] bg-white/5 lg:col-span-5" />
          <div className="h-80 rounded-[28px] bg-white/5 lg:col-span-7" />
        </div>
      )}

      {d && (
        <>
          <section className="mt-8 grid gap-4 lg:grid-cols-12">
            <article className="relative overflow-hidden rounded-[28px] border border-[var(--border)] bg-[#101418] p-6 lg:col-span-5">
              <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#c4a574]/10 blur-3xl" />
              <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--muted)]">Network occupancy</p>
              <OccupancyRing percent={d.occupancyPercent} label="utilised now" />
              <dl className="mt-2 grid grid-cols-3 gap-3 border-t border-[var(--border)] pt-4 text-center">
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">Capacity</dt>
                  <dd className="font-display mt-1 text-2xl tabular">{d.totalCapacity}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">In bay</dt>
                  <dd className="font-display mt-1 text-2xl tabular">{d.occupied}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">Open</dt>
                  <dd className="font-display mt-1 text-2xl tabular text-[#8fbfb6]">{d.available}</dd>
                </div>
              </dl>
              <p className="mt-3 text-xs text-[#8fbfa0]">+{d.occupancyVsYesterday}% vs yesterday · seeded comparison</p>
            </article>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <article className="rounded-[28px] border border-[var(--border)] bg-[#14110d] p-6">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#c4a574]">Today’s take</p>
                <p className="font-display mt-3 text-5xl text-[#f3e6cf] tabular">{formatMoney(d.todaysRevenue)}</p>
                <p className="mt-2 text-sm text-[var(--muted)]">Captured across confirmed and completed stays · TRY</p>
                <p className="mt-6 text-xs text-[#c4a574]">+{d.revenueVsYesterday ?? 8}% vs yesterday</p>
              </article>
              <article className="rounded-[28px] border border-[var(--border)] bg-[#101418] p-6">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--muted)]">On site now</p>
                <p className="font-display mt-3 text-5xl tabular">{d.activeBookings}</p>
                <p className="mt-2 text-sm text-[var(--muted)]">Active check-ins across the Istanbul set</p>
                <div className="mt-6 flex gap-6 text-sm">
                  <div>
                    <p className="text-[var(--muted)]">Reservations</p>
                    <p className="text-lg font-medium tabular">{d.todaysReservations}</p>
                  </div>
                  <div>
                    <p className="text-[var(--muted)]">Cancellations</p>
                    <p className="text-lg font-medium tabular">{d.cancellationRate}%</p>
                  </div>
                </div>
              </article>
              <article className="rounded-[28px] border border-[var(--border)] bg-[#101418] p-6 sm:col-span-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--muted)]">Hardware mesh</p>
                  <a href="/devices" className="text-xs text-[#c4a574] hover:underline">
                    Open simulator
                  </a>
                </div>
                <div className="mt-4 flex items-end justify-between gap-4">
                  <p className="font-display text-4xl tabular">
                    {d.deviceHealth.online}
                    <span className="text-xl text-[var(--muted)]">/{d.deviceHealth.total}</span>
                  </p>
                  <p className="max-w-sm text-sm text-[var(--muted)]">
                    Barriers, LPR, and LED guidance reporting through the mock adapter — the same path a supplier webhook would use.
                  </p>
                </div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full bg-[#8fbfb6]"
                    style={{ width: `${d.deviceHealth.total ? (d.deviceHealth.online / d.deviceHealth.total) * 100 : 0}%` }}
                  />
                </div>
              </article>
            </div>
          </section>

          <section className="mt-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-medium tracking-tight">Sites in frame</h2>
              <a href="/occupancy" className="text-xs text-[#c4a574] hover:underline">
                Floor view
              </a>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
              {(sites.data ?? []).map((site) => (
                <a
                  key={site.id}
                  href="/occupancy"
                  className="group rounded-[22px] border border-[var(--border)] bg-[#101418] p-4 transition hover:border-[#c4a574]/40 hover:bg-[#16120e]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">{site.district}</p>
                      <p className="mt-1 text-sm font-medium leading-snug">{site.name.replace(" Parking", "").replace(" Smart", "")}</p>
                    </div>
                    <span className="rounded-full bg-white/6 px-2 py-0.5 text-[10px] uppercase tracking-wide text-[#8fbfb6]">
                      {site.availabilityStatus}
                    </span>
                  </div>
                  <p className="font-display mt-4 text-3xl tabular">
                    {site.available}
                    <span className="text-base text-[var(--muted)]">/{site.capacity}</span>
                  </p>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/8">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#8fbfb6] to-[#c4a574]" style={{ width: `${site.occupancyPercent}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-[var(--muted)]">{site.occupancyPercent}% occupied · from {formatMoney(site.baseHourlyRate)}/hr</p>
                </a>
              ))}
            </div>
          </section>

          <section className="mt-4 grid gap-4 lg:grid-cols-12">
            <article className="rounded-[28px] border border-[var(--border)] bg-[#101418] p-5 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium">Occupancy pulse</h2>
                <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">Seeded 14-day history</span>
              </div>
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chart}>
                    <defs>
                      <linearGradient id="fillOcc" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#c4a574" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#c4a574" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="t" hide />
                    <YAxis domain={[0, 100]} hide />
                    <Tooltip
                      contentStyle={{ background: "#101418", border: "1px solid rgba(232,226,214,0.12)", borderRadius: 12, color: "#ece8df" }}
                      formatter={(v) => [`${Number(v)}%`, "Occupancy"]}
                    />
                    <Area type="monotone" dataKey="v" stroke="#c4a574" strokeWidth={2} fill="url(#fillOcc)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </article>

            <div className="grid gap-4 lg:col-span-5">
              <article className="rounded-[28px] border border-[var(--border)] bg-[#101418] p-5">
                <h2 className="text-sm font-medium">Intelligence</h2>
                <ul className="mt-4 space-y-3">
                  {d.insights.slice(0, 4).map((insight) => (
                    <li key={insight} className="border-l-2 border-[#c4a574]/50 pl-3 text-sm leading-relaxed text-[#d5d1c8]">
                      {insight}
                    </li>
                  ))}
                </ul>
              </article>
              <article className="rounded-[28px] border border-[var(--border)] bg-[#101418] p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-medium">Latest movements</h2>
                  <a href="/bookings" className="text-xs text-[#c4a574] hover:underline">
                    Ledger
                  </a>
                </div>
                <ul className="mt-3 space-y-3">
                  {recent.length === 0 && <li className="text-sm text-[var(--muted)]">No reservations in this window.</li>}
                  {recent.map((b) => (
                    <li key={b.id} className="flex items-center justify-between gap-3 text-sm">
                      <div>
                        <p className="font-medium">{b.bookingNumber}</p>
                        <p className="text-xs text-[var(--muted)]">
                          {b.facility.name} · {formatDateTime(b.startTime)}
                        </p>
                      </div>
                      <span className="rounded-full bg-white/6 px-2 py-0.5 text-[10px] uppercase tracking-wide">{b.status}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </section>
        </>
      )}
    </Shell>
  );
}
