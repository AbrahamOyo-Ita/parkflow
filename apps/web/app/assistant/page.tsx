"use client";

import { AppShell } from "@/components/app-shell";
import { Card, Skeleton } from "@/components/ui";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

export default function AssistantPage() {
  const recs = useQuery({
    queryKey: ["ai", "recs"],
    queryFn: () =>
      api.recommendations(41.0369, 28.985) as Promise<
        { id: string; name: string; score: number; explanation: string; available: number; distanceKm: number }[]
      >,
  });
  return (
    <AppShell>
      <h1 className="text-3xl font-semibold">AI parking assistant</h1>
      <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
        Rankings use a transparent weighted model: distance 30%, availability 25%, price 20%, occupancy forecast 15%, amenities 10%. This is not a black-box model.
      </p>
      {recs.isLoading && <Skeleton className="mt-6 h-40" />}
      <div className="mt-6 grid gap-3">
        {recs.data?.map((r, i) => (
          <Link key={r.id} href={`/parking?id=${encodeURIComponent(r.id)}`}>
            <Card>
              <p className="text-xs text-[var(--muted)]">Rank {i + 1} · score {r.score}</p>
              <h2 className="text-lg font-semibold">{r.name}</h2>
              <p className="text-sm">{r.explanation}</p>
            </Card>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
