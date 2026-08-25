"use client";

import { Shell } from "@/components/shell";
import { Card } from "@/components/ui";
import { SelectField, TextField } from "@/components/fields";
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
      <h1 className="font-display text-4xl">Reservations</h1>
      <div className="mt-4 flex flex-wrap gap-3">
        <TextField className="min-w-[220px] flex-1" tone="dark" placeholder="Booking, plate, email" value={q} onChange={setQ} />
        <SelectField
          className="min-w-[180px]"
          tone="dark"
          value={status}
          onChange={setStatus}
          placeholder="All statuses"
          options={[
            { value: "", label: "All statuses" },
            { value: "CONFIRMED", label: "Confirmed" },
            { value: "ACTIVE", label: "Active" },
            { value: "COMPLETED", label: "Completed" },
            { value: "CANCELLED", label: "Cancelled" },
          ]}
        />
      </div>
      <div className="mt-4 overflow-x-auto rounded-[22px] border border-[var(--border)] bg-[#101418]">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-[var(--muted)]">
              <th className="px-4 py-3">Booking</th>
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
                <td className="px-4 py-3 font-medium">{b.bookingNumber}</td>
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
