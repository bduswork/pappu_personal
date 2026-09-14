"use client";

import { useState } from "react";
import { metaTrack, newEventId } from "@/lib/metaPixel";

const inputClass =
  "w-full rounded-lg border border-line bg-white px-4 py-3 text-sm text-ink outline-none focus:border-red-500";

/** Book order form — posts to /api/order; orders land in the admin inbox. */
export default function OrderForm({
  publicationSlug,
  publicationTitle,
  ctaLabel = "অর্ডার নিশ্চিত করুন",
  unitPrice,
  currency = "BDT",
}: {
  publicationSlug: string;
  publicationTitle: string;
  ctaLabel?: string;
  /** Unit price (numeric) for the Meta Pixel Purchase value; omit if unknown. */
  unitPrice?: number;
  currency?: string;
}) {
  const [form, setForm] = useState({ name: "", mobile: "", address: "", quantity: "1" });
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setError("");
    const eventId = newEventId();
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, quantity: Number(form.quantity) || 1, publicationSlug, publicationTitle, eventId }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        setState("sent");
        const qty = Number(form.quantity) || 1;
        metaTrack(
          "Purchase",
          {
            currency,
            value: unitPrice ? unitPrice * qty : undefined,
            content_name: publicationTitle,
            content_ids: [publicationSlug],
            content_type: "product",
            num_items: qty,
          },
          eventId
        );
      } else {
        setState("error");
        setError(d.error || "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      }
    } catch {
      setState("error");
      setError("নেটওয়ার্ক সমস্যা। আবার চেষ্টা করুন।");
    }
  }

  if (state === "sent") {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-green-200 bg-green-50 p-8 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-green-600 text-white">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h3 className="mt-4 text-xl font-extrabold tracking-tight text-ink">অর্ডার নিশ্চিত হয়েছে ✓</h3>
        <p className="mt-2 text-ink-soft">ধন্যবাদ! আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
      <div className="grid gap-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">নাম</span>
          <input required value={form.name} onChange={(e) => set("name", e.target.value)} className={inputClass} placeholder="আপনার নাম" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">মোবাইল নম্বর</span>
          <input required value={form.mobile} onChange={(e) => set("mobile", e.target.value)} className={inputClass} placeholder="01XXXXXXXXX" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">সম্পূর্ণ ঠিকানা</span>
          <textarea required rows={3} value={form.address} onChange={(e) => set("address", e.target.value)} className={`${inputClass} resize-y`} placeholder="বাসা/রোড, এলাকা, থানা, জেলা" />
        </label>
        <label className="block max-w-[160px]">
          <span className="mb-1.5 block text-sm font-semibold text-ink">বইয়ের সংখ্যা</span>
          <input type="number" min={1} value={form.quantity} onChange={(e) => set("quantity", e.target.value)} className={inputClass} />
        </label>
      </div>

      {state === "error" && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={state === "sending"}
        className="mt-5 w-full rounded-full bg-red-600 px-7 py-3.5 text-base font-bold uppercase tracking-wide text-white shadow-sm transition-colors hover:bg-red-700 disabled:opacity-60"
      >
        {state === "sending" ? "পাঠানো হচ্ছে…" : ctaLabel}
      </button>
    </form>
  );
}
