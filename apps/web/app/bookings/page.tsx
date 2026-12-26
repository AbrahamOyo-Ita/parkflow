"use client";

import { AppShell } from "@/components/app-shell";
import { Badge, Card, EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { api, bookingKeys } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

type Booking = {
  id: string;
  bookingNumber: string;
  status: string;
  startTime: string;
  totalAmount: number;
  facility: { name: string };
};

function List({ title, items }: { title: string; items: Booking[] }) {
  return (
    <section className="mt-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-[var(--muted)]">Nothing here yet.</p>
      ) : (
        <div className="mt-3 grid gap-3">
          {items.map((b) => (
            <Link key={b.id} href={`/bookings/view?id=${encodeURIComponent(b.id)}`}>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{b.facility.name}</p>
                    <p className="text-sm text-[var(--muted)]">
                      {b.bookingNumber} · {formatDateTime(b.startTime)}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge tone={b.status === "ACTIVE" ? "ok" : b.status === "CONFIRMED" ? "info" : "neutral"}>{b.status}</Badge>
                    <p className="mt-1 text-sm">{formatMoney(Number(b.totalAmount))}</p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default function BookingsPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: bookingKeys.all,
    queryFn: () => api.bookings() as Promise<{ upcoming: Booking[]; active: Booking[]; history: Booking[] }>,
  });
  return (
    <AppShell>
      <h1 className="text-3xl font-semibold">Bookings</h1>
      {isLoading && <Skeleton className="mt-4 h-32" />}
      {error && <ErrorState message="Could not load bookings. Cached history is not treated as live." />}
      {data && (
        <>
          <List title="Active" items={data.active} />
          <List title="Upcoming" items={data.upcoming} />
          <List title="History" items={data.history} />
          {data.active.length + data.upcoming.length + data.history.length === 0 && (
            <EmptyState title="No reservations yet" body="Explore Istanbul demo sites and reserve a space before you arrive." />
          )}
        </>
      )}
    </AppShell>
  );
}
