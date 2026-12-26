"use client";

import { AppShell } from "@/components/app-shell";
import { Badge, Button, Card, ErrorState, Skeleton } from "@/components/ui";
import { api, bookingKeys } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useIdParam } from "@/lib/use-id-param";
import { Suspense, useEffect, useState } from "react";
import QRCode from "qrcode";

function BookingDetailPage() {
  const params = useIdParam();
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: bookingKeys.detail(params.id),
    queryFn: () =>
      api.booking(params.id) as Promise<{
        id: string;
        bookingNumber: string;
        status: string;
        startTime: string;
        expectedEndTime: string;
        totalAmount: number;
        finalAmount?: number;
        baseAmount: number;
        dynamicAdjustment: number;
        serviceFee: number;
        facility: { name: string; address: string; latitude: number; longitude: number };
        vehicle: { licensePlate: string; nickname: string };
      }>,
  });
  const [qr, setQr] = useState<string>("");
  useEffect(() => {
    if (data?.bookingNumber) {
      QRCode.toDataURL(`parkflow:${data.bookingNumber}`, { margin: 1, width: 220 }).then(setQr);
    }
  }, [data?.bookingNumber]);

  const checkIn = useMutation({
    mutationFn: () => api.checkIn(params.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: bookingKeys.detail(params.id) }),
  });
  const checkOut = useMutation({
    mutationFn: () => api.checkOut(params.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: bookingKeys.detail(params.id) }),
  });
  const cancel = useMutation({
    mutationFn: () => api.cancelBooking(params.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: bookingKeys.detail(params.id) }),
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
        <ErrorState message="Booking not found." />
      </AppShell>
    );
  }

  const maps = `https://www.google.com/maps/dir/?api=1&destination=${data.facility.latitude},${data.facility.longitude}`;

  return (
    <AppShell>
      <p className="text-sm text-[var(--muted)]">Confirmation</p>
      <h1 className="text-3xl font-semibold">{data.bookingNumber}</h1>
      <Badge tone={data.status === "ACTIVE" ? "ok" : "info"}>{data.status}</Badge>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="font-semibold">{data.facility.name}</h2>
          <p className="text-sm text-[var(--muted)]">{data.facility.address}</p>
          <p className="mt-3 text-sm">Arrival {formatDateTime(data.startTime)}</p>
          <p className="text-sm">Expected departure {formatDateTime(data.expectedEndTime)}</p>
          <p className="text-sm">Vehicle {data.vehicle.nickname} · {data.vehicle.licensePlate}</p>
          <p className="mt-3 text-lg font-semibold">{formatMoney(Number(data.finalAmount ?? data.totalAmount))}</p>
          <p className="text-xs text-[var(--muted)]">
            Base {formatMoney(Number(data.baseAmount))} · demand {formatMoney(Number(data.dynamicAdjustment))} · fee {formatMoney(Number(data.serviceFee))}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={maps} target="_blank" rel="noreferrer">
              <Button>Navigate</Button>
            </a>
            {data.status === "CONFIRMED" && (
              <>
                <Button onClick={() => checkIn.mutate()} disabled={checkIn.isPending}>
                  Simulate arrival
                </Button>
                <Button variant="danger" onClick={() => cancel.mutate()} disabled={cancel.isPending}>
                  Cancel
                </Button>
              </>
            )}
            {data.status === "ACTIVE" && (
              <Button onClick={() => checkOut.mutate()} disabled={checkOut.isPending}>
                Simulate exit
              </Button>
            )}
          </div>
          {(checkIn.error || checkOut.error || cancel.error) && (
            <p className="mt-2 text-sm text-[#b42318]">{(checkIn.error || checkOut.error || cancel.error)?.message}</p>
          )}
        </Card>
        <Card className="flex flex-col items-center">
          <p className="text-sm text-[var(--muted)]">Entry QR contains only the booking identifier</p>
          {qr ? <img src={qr} alt={`QR for ${data.bookingNumber}`} className="mt-4" /> : <p>Generating QR…</p>}
        </Card>
      </div>
    </AppShell>
  );
}

export default function BookingDetailPageRoute() {
  return (
    <Suspense fallback={null}>
      <BookingDetailPage />
    </Suspense>
  );
}
