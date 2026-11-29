"use client";

import { useState } from "react";
import { metaTrack, newEventId, fireMetaEvent, type MetaPixelEvent } from "@/lib/metaPixel";
import { normalizeBdMobile, BD_MOBILE_HINT, BD_MOBILE_ERROR } from "@/lib/bdMobile";
import { taka } from "@/lib/publications";

const inputClass =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink outline-none focus:border-red-500";
const MAX_QTY = 10;

/**
 * Book order form (Cash on Delivery) — posts to /api/order; orders land in
 * Admin → Book Orders. Shows book × qty + delivery = total before submitting.
 *
 * Meta Pixel: InitiateCheckout when someone starts filling it (deduped with the
 * page's order buttons — once per page load); Purchase on a saved order, with
 * the same eventId the server sends through the Conversions API.
 */
export default function OrderForm({
  publicationSlug,
  publicationTitle,
  ctaLabel = "অর্ডার নিশ্চিত করুন",
  unitPrice,
  deliveryCharge,
  currency = "BDT",
  startPixel,
}: {
  publicationSlug: string;
  publicationTitle: string;
  ctaLabel?: string;
  /** Unit price the buyer pays now (৳). */
  unitPrice: number;
  /** Delivery charge for the order (৳, 0 = free). */
  deliveryCharge: number;
  currency?: string;
  /** InitiateCheckout fired on the first interaction with the form. */
  startPixel?: MetaPixelEvent;
}) {
  const [form, setForm] = useState({ name: "", mobile: "", address: "" });
  const [qty, setQty] = useState(1);
  const [mobileError, setMobileError] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [paid, setPaid] = useState<number | null>(null);
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const books = unitPrice * qty;
  const total = books + deliveryCharge;

  function checkMobile(): string {
    const m = normalizeBdMobile(form.mobile);
    setMobileError(form.mobile && !m ? BD_MOBILE_ERROR : "");
    return m;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const mobile = checkMobile();
    if (!mobile) {
      setMobileError(BD_MOBILE_ERROR);
      return;
    }
    setState("sending");
    setError("");
    const eventId = newEventId();
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, mobile, quantity: qty, publicationSlug, publicationTitle, eventId }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        setPaid(typeof d.total === "number" ? d.total : total);
        setState("sent");
        metaTrack(
          "Purchase",
          {
            currency,
            value: unitPrice > 0 ? books : undefined,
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
        {paid !== null && paid > 0 && (
          <p className="mt-2 font-semibold text-ink">বই হাতে পেয়ে মোট {taka(paid)} দেবেন।</p>
        )}
        <p className="mt-2 text-ink-soft">ধন্যবাদ! আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} onFocusCapture={() => fireMetaEvent(startPixel)} noValidate>
      <div className="grid gap-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-ink">নাম</span>
          <input
            required
            autoComplete="name"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            className={inputClass}
            placeholder="আপনার নাম"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-ink">মোবাইল নম্বর</span>
          <input
            required
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={20}
            value={form.mobile}
            onChange={(e) => {
              set("mobile", e.target.value);
              if (mobileError) setMobileError("");
            }}
            onBlur={checkMobile}
            aria-invalid={!!mobileError}
            aria-describedby="order-mobile-hint"
            className={`${inputClass} tracking-wide ${mobileError ? "border-red-500" : ""}`}
            placeholder="01XXXXXXXXX"
          />
          <span id="order-mobile-hint" className={`mt-1.5 block text-xs ${mobileError ? "font-semibold text-red-600" : "text-ink-soft"}`}>
            {mobileError || BD_MOBILE_HINT}
          </span>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-ink">সম্পূর্ণ ঠিকানা</span>
          <textarea
            required
            rows={3}
            autoComplete="street-address"
            value={form.address}
            onChange={(e) => set("address", e.target.value)}
            className={`${inputClass} resize-y`}
            placeholder="বাসা/রোড, এলাকা, থানা, জেলা"
          />
        </label>
        <div>
          <span className="mb-1.5 block text-sm font-bold text-ink">বইয়ের সংখ্যা</span>
          <div className="inline-flex items-center overflow-hidden rounded-xl border border-line bg-white">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
              aria-label="একটি কমান"
              className="h-12 w-12 bg-slate-50 text-2xl text-ink transition-colors hover:bg-slate-100 disabled:opacity-40"
            >
              −
            </button>
            <span className="min-w-[3.25rem] text-center text-lg font-extrabold tabular-nums text-ink" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
              disabled={qty >= MAX_QTY}
              aria-label="একটি বাড়ান"
              className="h-12 w-12 bg-slate-50 text-2xl text-ink transition-colors hover:bg-slate-100 disabled:opacity-40"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Order summary — the buyer sees the full amount before ordering */}
      {unitPrice > 0 && (
        <div className="mt-5 rounded-2xl border border-red-200 bg-white px-4 py-3.5">
          <div className="flex justify-between gap-3 py-1 text-[15px]">
            <span className="text-ink-soft">
              বইয়ের মূল্য ({taka(unitPrice)} × {qty})
            </span>
            <span className="font-bold text-ink">{taka(books)}</span>
          </div>
          <div className="flex justify-between gap-3 py-1 text-[15px]">
            <span className="text-ink-soft">ডেলিভারি চার্জ (সারা বাংলাদেশ)</span>
            <span className="font-bold text-ink">{deliveryCharge > 0 ? taka(deliveryCharge) : "ফ্রি"}</span>
          </div>
          <div className="my-2 border-t border-dashed border-red-300" />
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-base font-extrabold text-ink">মোট</span>
            <span className="text-2xl font-extrabold text-red-700">{taka(total)}</span>
          </div>
          <p className="mt-1 text-xs text-ink-soft">বই হাতে পেয়ে টাকা দেবেন — Cash on Delivery</p>
        </div>
      )}

      {state === "error" && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={state === "sending"}
        className="mt-5 w-full rounded-full bg-red-600 px-7 py-4 text-base font-extrabold text-white shadow-lg shadow-red-600/30 transition-colors hover:bg-red-700 disabled:opacity-60"
      >
        {state === "sending" ? "পাঠানো হচ্ছে…" : unitPrice > 0 ? `${ctaLabel} · ${taka(total)}` : ctaLabel}
      </button>
    </form>
  );
}
