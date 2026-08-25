"use client";

export function OccupancyRing({ percent, label }: { percent: number; label: string }) {
  const r = 72;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, percent)) / 100) * c;
  return (
    <div className="relative mx-auto h-[200px] w-[200px]">
      <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="90" cy="90" r={r} fill="none" stroke="rgba(232,226,214,0.08)" strokeWidth="10" />
        <circle
          cx="90"
          cy="90"
          r={r}
          fill="none"
          stroke="url(#occ)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
        <defs>
          <linearGradient id="occ" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8fbfb6" />
            <stop offset="100%" stopColor="#c4a574" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="font-display text-5xl tabular leading-none">{percent}%</p>
        <p className="mt-2 text-[10px] uppercase tracking-[0.22em] text-[var(--muted)]">{label}</p>
      </div>
    </div>
  );
}
