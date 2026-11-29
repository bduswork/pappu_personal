"use client";

import { useEffect, useState } from "react";
import { offerEndLabel as endDateLabel } from "@/lib/publications";

const pad = (n: number) => String(n).padStart(2, "0");

function parts(ms: number) {
  return {
    days: Math.floor(ms / 86400000),
    hours: Math.floor((ms % 86400000) / 3600000),
    mins: Math.floor((ms % 3600000) / 60000),
    secs: Math.floor((ms % 60000) / 1000),
  };
}

const ClockIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

/**
 * Countdown to a real offer end date set in admin. It never resets: when the
 * date passes it disappears (the server stops showing the discount on the next
 * page load). Renders placeholders until mounted, so there is no SSR/client
 * clock mismatch and no layout jump.
 *  - variant "hero": the boxed countdown on the blue hero
 *  - variant "pill": one compact line (closing section)
 */
export default function OfferCountdown({
  endsAt,
  variant = "hero",
}: {
  endsAt: string;
  variant?: "hero" | "pill";
}) {
  const [now, setNow] = useState<number | null>(null);
  const end = Date.parse(endsAt);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!Number.isFinite(end)) return null;
  if (now !== null && now >= end) return null; // offer over — never shown as running

  const left = now === null ? null : parts(end - now);
  const date = endDateLabel(endsAt);

  if (variant === "pill") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-700 shadow-sm">
        <ClockIcon className="h-3.5 w-3.5" />
        <span suppressHydrationWarning>অফার শেষ: {date}</span>
        {left && (
          <span>
            · বাকি {left.days > 0 ? `${left.days} দিন ` : ""}
            {left.hours} ঘণ্টা{left.days === 0 ? ` ${left.mins} মিনিট` : ""}
          </span>
        )}
      </span>
    );
  }

  const units: [string, string][] = [
    [left ? pad(left.days) : "--", "দিন"],
    [left ? pad(left.hours) : "--", "ঘণ্টা"],
    [left ? pad(left.mins) : "--", "মিনিট"],
    [left ? pad(left.secs) : "--", "সেকেন্ড"],
  ];

  return (
    <div className="max-w-md rounded-2xl border border-white/35 bg-slate-900/20 p-3.5 sm:p-4">
      <p className="flex items-center gap-2 text-sm font-bold text-white">
        <ClockIcon /> অফার শেষ হতে বাকি
      </p>
      <div className="mt-2.5 grid grid-cols-4 gap-2" role="timer" aria-live="off">
        {units.map(([v, label]) => (
          <div key={label} className="rounded-xl bg-white py-2 text-center">
            <div className="text-2xl font-extrabold leading-tight text-red-700 tabular-nums">{v}</div>
            <div className="text-[11px] text-ink-soft">{label}</div>
          </div>
        ))}
      </div>
      <p className="mt-2.5 text-sm text-white" suppressHydrationWarning>
        অফার শেষ: <b>{date}</b>
      </p>
    </div>
  );
}
