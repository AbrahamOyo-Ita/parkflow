"use client";

import { Shell } from "@/components/shell";
import { Card } from "@/components/ui";
import { api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

export default function BookingsPage() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const query = `?q=${encodeURIComponent(q)}${status ? `&status=${status}` : ""}`;
  const list = useQuery({
    queryKey: ["operator", "bookings", query],
    queryFn: () =>
      api.operatorBookings(query) as Promise<
        { id: string; bookingNumber: string; status: string; totalAmount: number; startTime: string; user: { email: string }; vehicle: { licensePlate: string }; facility: { name: string } }[]
      >,
  });
  return (
    <Shell>
      <h1 className="text-3xl font-semibold">Bookings</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        <input className="rounded-2xl border border-[var(--border)] bg-[#101418] px-3 py-2" placeholder="Booking, plate, email" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="rounded-2xl border border-[var(--border)] bg-[#101418] px-3 py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {["CONFIRMED", "ACTIVE", "COMPLETED", "CANCELLED"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-[var(--muted)]">
              <th className="py-2">Booking</th>
              <th>Customer</th>
              <th>Plate</th>
              <th>Site</th>
              <th>Status</th>
              <th>When</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {list.data?.map((b) => (
              <tr key={b.id} className="border-b border-[var(--border)]">
                <td className="py-2 font-medium">{b.bookingNumber}</td>
                <td>{b.user.email}</td>
                <td>{b.vehicle.licensePlate}</td>
                <td>{b.facility.name}</td>
                <td>{b.status}</td>
                <td>{formatDateTime(b.startTime)}</td>
                <td>{formatMoney(Number(b.totalAmount))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {list.data?.length === 0 && <Card className="mt-4">No bookings match this filter.</Card>}
    </Shell>
  );
}
