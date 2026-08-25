"use client";

import Link from "next/link";

export default function MobilePreview() {
  return (
    <main className="flex min-h-screen flex-col items-center bg-[#142227] px-4 py-8 text-[#f4efe6]">
      <p className="text-[11px] uppercase tracking-[0.22em] text-[#b8c4c0]">Expo-style phone preview</p>
      <h1 className="mt-2 text-3xl font-semibold">ParkFlow on a phone</h1>
      <p className="mt-2 max-w-md text-center text-sm text-[#c5cdc8]">
        This is the driver web app at iPhone width — the same Explore / Bookings / AI / Profile journey as the React Native app. Sign in with driver@smartparking.demo / ParkFlow!2026 inside the device.
      </p>
      <p className="mt-2 text-center text-xs text-[#9aa8a3]">
        To run the real Expo app on a device: from the repo, <code>pnpm --filter @parkflow/mobile dev</code> then scan the QR with Expo Go.
      </p>
      <div className="mt-8 overflow-hidden rounded-[40px] border-[10px] border-[#0b1012] shadow-[0_40px_80px_rgba(0,0,0,0.45)]">
        <iframe title="ParkFlow phone" src="/login" className="h-[760px] w-[390px] border-0 bg-[#f4efe6]" />
      </div>
      <Link href="/" className="mt-6 text-sm underline">
        Back to how-to
      </Link>
    </main>
  );
}
