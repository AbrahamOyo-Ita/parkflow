"use client";

import { usePathname } from "next/navigation";
import { api, clearToken, getToken } from "@/lib/api";
import { useEffect, useState } from "react";
import {
  Activity,
  Building2,
  Cpu,
  LayoutDashboard,
  LineChart,
  LogOut,
  ParkingCircle,
  ScrollText,
  SlidersHorizontal,
  Ticket,
  Users,
} from "lucide-react";

const links = [
  { href: "/", label: "Command", icon: LayoutDashboard },
  { href: "/occupancy", label: "Live floor", icon: ParkingCircle },
  { href: "/bookings", label: "Reservations", icon: Ticket },
  { href: "/devices", label: "Hardware", icon: Cpu },
  { href: "/analytics", label: "Demand", icon: LineChart },
  { href: "/facilities", label: "Sites", icon: Building2 },
  { href: "/users", label: "People", icon: Users },
  { href: "/audit", label: "Audit", icon: ScrollText },
  { href: "/demo", label: "Demo desk", icon: SlidersHorizontal },
];

function go(href: string) {
  window.location.assign(href);
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [ok, setOk] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!getToken()) {
        window.location.assign("/login");
        return;
      }
      try {
        await api.me();
        if (!cancelled) setOk(true);
      } catch {
        clearToken();
        if (!cancelled) {
          setAuthError("Session expired. Redirecting to sign in…");
          window.location.assign("/login");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ok) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 text-sm text-[var(--muted)]">
        <p>{authError ?? "Opening command center…"}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen md:pl-[248px]">
      <aside className="border-b border-[var(--border)] bg-[#0b0e10]/90 backdrop-blur-xl md:fixed md:inset-y-0 md:left-0 md:flex md:w-[248px] md:flex-col md:border-b-0 md:border-r">
        <div className="px-6 py-7">
          <div className="flex items-center gap-2 text-[#8fbfb6]">
            <Activity size={16} aria-hidden />
            <span className="text-[10px] uppercase tracking-[0.28em]">Istanbul · live</span>
          </div>
          <p className="font-display mt-3 text-[34px] leading-none text-[#ece8df]">ParkFlow</p>
          <p className="mt-2 text-xs text-[var(--muted)]">Operator command</p>
        </div>
        <nav className="flex flex-wrap gap-1 px-3 pb-4 md:flex-1 md:flex-col" aria-label="Operator sections">
          {links.map((item) => {
            const active = item.href === "/" ? path === "/" : path.startsWith(item.href);
            const Icon = item.icon;
            return (
              <button
                key={item.href}
                type="button"
                onClick={() => go(item.href)}
                aria-current={active ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm transition ${
                  active
                    ? "bg-white/8 text-[#ece8df] shadow-[inset_0_0_0_1px_rgba(232,226,214,0.12)]"
                    : "text-[#9aa39a] hover:bg-white/4 hover:text-[#ece8df]"
                }`}
              >
                <Icon size={16} aria-hidden />
                {item.label}
              </button>
            );
          })}
        </nav>
        <button
          type="button"
          className="m-3 mb-5 flex items-center gap-2 rounded-2xl px-3 py-2.5 text-left text-sm text-[#9aa39a] hover:bg-white/5 hover:text-[#ece8df]"
          onClick={async () => {
            await api.logout().catch(() => undefined);
            clearToken();
            window.location.assign("/login");
          }}
        >
          <LogOut size={16} aria-hidden />
          Sign out
        </button>
      </aside>
      <main className="mx-auto max-w-[1440px] px-4 py-6 md:px-8 md:py-8">{children}</main>
    </div>
  );
}
