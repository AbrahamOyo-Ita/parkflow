"use client";

import { Button, Card } from "@/components/ui";
import Link from "next/link";

const PASSWORD = "ParkFlow!2026";

export default function StartPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-xs uppercase tracking-[0.22em] text-[var(--muted)]">Istanbul demonstration</p>
      <h1 className="mt-2 text-4xl font-semibold text-primary">How to use ParkFlow</h1>
      <p className="mt-3 text-[var(--muted)]">
        There are two websites (driver and operator) plus a phone-sized preview. Password for every demo account is{" "}
        <strong className="text-foreground">{PASSWORD}</strong>.
      </p>
      <Link href="/login">
        <Button className="mt-6 w-full py-3 text-base sm:w-auto">Book parking now</Button>
      </Link>

      <ol className="mt-8 space-y-4">
        <li>
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#1a6b75]">Step 1 · Driver</p>
            <h2 className="mt-1 text-xl font-semibold">Find and reserve parking</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Sign in as <code>driver@smartparking.demo</code>. Search Taksim, open Taksim Smart Park, tap Reserve, confirm Visa 4242. Then open the booking and tap Simulate arrival / Simulate exit.
            </p>
            <Link href="/login">
              <Button className="mt-4">Sign in and book parking</Button>
            </Link>
          </Card>
        </li>
        <li>
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#1a6b75]">Step 2 · Operator</p>
            <h2 className="mt-1 text-xl font-semibold">Watch the command center</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              In another tab open the operator portal and sign in as <code>operator@smartparking.demo</code>. You should see the dark Istanbul command dashboard (occupancy ring, site cards). After a driver books, check Reservations and Live floor.
            </p>
            <p className="mt-2 text-sm text-[var(--muted)]">Operator URL uses port 43124 — use the Command preview, not this driver preview.</p>
          </Card>
        </li>
        <li>
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#1a6b75]">Step 3 · Phone UI</p>
            <h2 className="mt-1 text-xl font-semibold">Taste the mobile layout</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              The native app is Expo (iOS/Android). In this cloud preview, use the phone frame below — same driver account and the same booking flow, squeezed to a 390px screen.
            </p>
            <Link href="/m">
              <Button className="mt-4">Open phone preview</Button>
            </Link>
          </Card>
        </li>
      </ol>
    </main>
  );
}
