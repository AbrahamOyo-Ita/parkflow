"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CalendarDays, Check, ChevronDown, Eye, EyeOff } from "lucide-react";

export type SelectOption = { value: string; label: string; hint?: string };

type FieldTone = "dark" | "light";

const tones = {
  dark: {
    trigger: "border-[var(--border)] bg-[#101418] text-[#ece8df] hover:border-[#c4a574]/50",
    menu: "border-[var(--border)] bg-[#14181c] text-[#ece8df] shadow-[0_24px_60px_rgba(0,0,0,0.45)]",
    option: "hover:bg-white/6",
    active: "bg-white/8 text-[#c4a574]",
    muted: "text-[var(--muted)]",
    label: "text-[var(--muted)]",
  },
  light: {
    trigger: "border-[var(--border)] bg-white text-[var(--foreground)] hover:border-[#1a6b75]/40",
    menu: "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] shadow-[0_18px_40px_rgba(20,34,39,0.12)]",
    option: "hover:bg-black/4",
    active: "bg-[#eef7f8] text-[#0e3a45]",
    muted: "text-[var(--muted)]",
    label: "text-[var(--muted)]",
  },
};

export function FieldLabel({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--muted)]">
      {children}
    </label>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  tone = "light",
  className = "",
  autoComplete,
  name,
  disabled,
  min,
  max,
  step,
  inputMode,
  "aria-label": ariaLabel,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  tone?: FieldTone;
  className?: string;
  autoComplete?: string;
  name?: string;
  disabled?: boolean;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  "aria-label"?: string;
}) {
  const id = useId();
  const t = tones[tone];
  const isPassword = type === "password";
  const [visible, setVisible] = useState(false);
  const inputType = isPassword ? (visible ? "text" : "password") : type;
  return (
    <div className={className}>
      {label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
      <div className="relative">
        <input
          id={id}
          name={name}
          type={inputType}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          min={min}
          max={max}
          step={step}
          inputMode={inputMode}
          aria-label={ariaLabel}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full rounded-2xl border px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1a6b75]/50 disabled:opacity-50 ${isPassword ? "pr-11" : ""} ${t.trigger}`}
        />
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible((v) => !v)}
            className={`absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 transition hover:opacity-100 ${t.muted} opacity-80`}
          >
            {visible ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
          </button>
        )}
      </div>
    </div>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "Select…",
  tone = "dark",
  className = "",
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  options: SelectOption[];
  placeholder?: string;
  tone?: FieldTone;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const t = tones[tone];
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className={`relative ${className}`} ref={root}>
      {label && <FieldLabel>{label}</FieldLabel>}
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left text-sm transition ${t.trigger}`}
      >
        <span className={selected ? "" : t.muted}>{selected?.label ?? placeholder}</span>
        <ChevronDown size={16} className={`shrink-0 opacity-70 transition ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <ul
          role="listbox"
          className={`absolute z-40 mt-2 max-h-64 w-full overflow-auto rounded-2xl border py-1 ${t.menu}`}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-sm ${t.option} ${active ? t.active : ""}`}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                >
                  <span>
                    {opt.label}
                    {opt.hint && <span className={`mt-0.5 block text-xs ${t.muted}`}>{opt.hint}</span>}
                  </span>
                  {active && <Check size={14} aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** value format: YYYY-MM-DDTHH:mm (local) */
export function DateTimeField({
  label,
  value,
  onChange,
  tone = "light",
  className = "",
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  tone?: FieldTone;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const t = tones[tone];
  const parsed = value ? new Date(value) : new Date();
  const valid = !Number.isNaN(parsed.getTime());
  const base = valid ? parsed : new Date();
  const [year, setYear] = useState(base.getFullYear());
  const [month, setMonth] = useState(base.getMonth());
  const [day, setDay] = useState(base.getDate());
  const [hour, setHour] = useState(base.getHours());
  const [minute, setMinute] = useState(Math.floor(base.getMinutes() / 15) * 15);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDow = new Date(year, month, 1).getDay();
  const display = valid
    ? new Intl.DateTimeFormat("en-GB", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(parsed)
    : "Pick arrival";

  const commit = (y: number, m: number, d: number, h: number, min: number) => {
    onChange(`${y}-${pad(m + 1)}-${pad(d)}T${pad(h)}:${pad(min)}`);
  };

  const monthLabel = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(new Date(year, month, 1));

  return (
    <div className={`relative ${className}`} ref={root}>
      {label && <FieldLabel>{label}</FieldLabel>}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left text-sm transition ${t.trigger}`}
      >
        <span>{display}</span>
        <CalendarDays size={16} className="opacity-70" aria-hidden />
      </button>
      {open && (
        <div className={`absolute z-40 mt-2 w-[320px] rounded-2xl border p-4 ${t.menu}`}>
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              className="rounded-lg px-2 py-1 text-sm hover:bg-black/5"
              onClick={() => {
                const next = new Date(year, month - 1, 1);
                setYear(next.getFullYear());
                setMonth(next.getMonth());
              }}
            >
              ‹
            </button>
            <p className="text-sm font-medium">{monthLabel}</p>
            <button
              type="button"
              className="rounded-lg px-2 py-1 text-sm hover:bg-black/5"
              onClick={() => {
                const next = new Date(year, month + 1, 1);
                setYear(next.getFullYear());
                setMonth(next.getMonth());
              }}
            >
              ›
            </button>
          </div>
          <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[10px] uppercase tracking-wide text-[var(--muted)]">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDow }).map((_, i) => (
              <span key={`e-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const d = i + 1;
              const active = d === day && month === base.getMonth() && year === base.getFullYear() && valid;
              return (
                <button
                  key={d}
                  type="button"
                  className={`rounded-lg py-2 text-sm ${active ? "bg-[#0e3a45] text-white" : "hover:bg-black/5"}`}
                  onClick={() => {
                    setDay(d);
                    commit(year, month, d, hour, minute);
                  }}
                >
                  {d}
                </button>
              );
            })}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <SelectField
              label="Hour"
              tone={tone}
              value={String(hour)}
              onChange={(v) => {
                const h = Number(v);
                setHour(h);
                commit(year, month, day, h, minute);
              }}
              options={Array.from({ length: 24 }, (_, h) => ({ value: String(h), label: pad(h) }))}
            />
            <SelectField
              label="Minute"
              tone={tone}
              value={String(minute)}
              onChange={(v) => {
                const m = Number(v);
                setMinute(m);
                commit(year, month, day, hour, m);
              }}
              options={[0, 15, 30, 45].map((m) => ({ value: String(m), label: pad(m) }))}
            />
          </div>
          <button
            type="button"
            className="mt-3 w-full rounded-xl bg-[#0e3a45] py-2 text-sm font-semibold text-white"
            onClick={() => setOpen(false)}
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}

export function SegmentedField({
  label,
  value,
  onChange,
  options,
  tone = "light",
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  options: SelectOption[];
  tone?: FieldTone;
}) {
  const t = tones[tone];
  return (
    <div>
      {label && <FieldLabel>{label}</FieldLabel>}
      <div className={`grid gap-2 rounded-2xl border p-1 ${tone === "dark" ? "border-[var(--border)] bg-[#101418]" : "border-[var(--border)] bg-white"}`} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className={`rounded-xl px-2 py-2 text-xs font-semibold transition sm:text-sm ${active ? (tone === "dark" ? "bg-[#ece8df] text-[#0c1012]" : "bg-[#0e3a45] text-white") : t.muted}`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
