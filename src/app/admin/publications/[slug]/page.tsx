"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import AdminIcon from "@/components/admin/AdminIcon";
import EditorHeader from "@/components/admin/EditorHeader";
import BlockCard from "@/components/admin/BlockCard";
import Field from "@/components/admin/Field";
import ImageField from "@/components/admin/ImageField";
import { usePageStatus } from "@/components/admin/usePageStatus";
import { Toggle } from "@/components/admin/ui";
import {
  withPublicationsDefaults,
  taka,
  deliveryLine,
  type Publication,
  type Review,
} from "@/lib/publications";

const inputCls =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brand-green";
const labelCls = "mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-faint";

/** A ৳ amount input (whole taka, never negative). */
function MoneyField({
  label,
  value,
  onChange,
  hint,
  highlight,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  hint?: string;
  highlight?: boolean;
}) {
  return (
    <label className="block">
      <span className={`${labelCls} ${highlight ? "text-brand-blue-dark" : ""}`}>{label}</span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        step={1}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => {
          const n = Math.round(Number(e.target.value));
          onChange(Number.isFinite(n) && n >= 0 ? n : 0);
        }}
        className={`${inputCls} ${highlight ? "border-brand-blue bg-brand-blue-tint font-semibold" : ""}`}
      />
      {hint && <span className="mt-1 block text-xs text-ink-faint">{hint}</span>}
    </label>
  );
}

const pad2 = (n: number) => String(n).padStart(2, "0");
/** ISO → value for <input type="datetime-local"> in the admin's own time zone. */
function isoToLocalInput(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
function localInputToIso(local: string): string {
  if (!local) return "";
  const d = new Date(local);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}

/** A simple editor for a list of plain-string lines. */
function LineList({
  label,
  items,
  onChange,
}: {
  label: string;
  items: string[];
  onChange: (v: string[]) => void;
}) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-faint">{label}</p>
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={i} className="flex gap-2">
            <input
              value={it}
              onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brand-green"
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="shrink-0 rounded-md p-1.5 text-ink-faint hover:bg-red-50 hover:text-red-500"
              aria-label="Remove line"
            >
              <AdminIcon name="trash" className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...items, ""])}
        className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:text-brand-blue-dark"
      >
        <AdminIcon name="plus" className="h-4 w-4" /> Add line
      </button>
    </div>
  );
}

export default function PublicationEditor() {
  const slug = String(useParams().slug || "");
  const [pub, setPub] = useState<Publication | null>(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [contact, setContact] = useState<{ whatsapp: string; phone: string } | null>(null);
  const ps = usePageStatus(`/${slug}`);

  // Contact numbers live in Settings → Contact; shown here read-only.
  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((s) => setContact({ whatsapp: s?.contact?.whatsapp || "", phone: s?.contact?.phone || "" }))
      .catch(() => setContact({ whatsapp: "", phone: "" }));
  }, []);

  useEffect(() => {
    fetch("/api/publications")
      .then((r) => r.json())
      .then((d) => {
        const found = withPublicationsDefaults(d).publications.find((p) => p.slug === slug);
        if (found) setPub(found);
        else setMissing(true);
      })
      .catch(() => setMissing(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const upd = (fn: (p: Publication) => Publication) => setPub((p) => (p ? fn(p) : p));
  const set = <K extends keyof Publication>(k: K, v: Publication[K]) => upd((p) => ({ ...p, [k]: v }));
  // Landing helpers
  const L = pub?.landing;
  const setL = <K extends keyof NonNullable<typeof L>>(k: K, v: NonNullable<typeof L>[K]) =>
    upd((p) => ({ ...p, landing: { ...p.landing, [k]: v } }));

  async function save() {
    if (!pub) return;
    setSaving(true);
    setSaved(false);
    try {
      const latest = withPublicationsDefaults(
        await fetch("/api/publications").then((r) => r.json())
      ).publications;
      const next = latest.map((p) => (p.id === pub.id ? pub : p));
      const res = await fetch("/api/publications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publications: next }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-ink-faint">Loading…</p>;
  if (missing || !pub || !L)
    return (
      <EditorHeader title="Publication not found" description="This book no longer exists." viewHref="/publications" />
    );

  return (
    <div>
      <EditorHeader
        title={`Edit: ${pub.title}`}
        description={`Book landing page at /${slug}. Orders arrive in Book Orders.`}
        viewHref={`/${slug}`}
        onSave={save}
        saving={saving}
        saved={saved}
        status={ps.status}
        onStatusChange={ps.change}
      />

      <BlockCard label="Book">
        <div className="grid gap-4 lg:grid-cols-[160px_1fr]">
          <ImageField value={pub.cover} onChange={(v) => set("cover", v)} label="Cover" boxClass="aspect-[3/4] w-full" />
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Title" value={pub.title} onChange={(v) => set("title", v)} />
              <Field label="Subtitle / tagline" value={pub.subtitle} onChange={(v) => set("subtitle", v)} />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Author" value={pub.author} onChange={(v) => set("author", v)} />
              <Field label="Publisher" value={pub.publisher} onChange={(v) => set("publisher", v)} placeholder="কেন্দ্রবিন্দু" />
              <Field label="Category" value={pub.category} onChange={(v) => set("category", v)} />
            </div>
            <Field label="URL (fixed)" value={`/${slug}`} onChange={() => {}} />
            <Field label="Short description (for the Publications list)" textarea value={pub.shortDescription} onChange={(v) => set("shortDescription", v)} />
          </div>
        </div>
      </BlockCard>

      <BlockCard label="Price & delivery" hint="the page adds these up for the buyer">
        <div className="grid gap-3 sm:grid-cols-4">
          <MoneyField label="Price (৳)" value={pub.price} onChange={(v) => set("price", v)} />
          <MoneyField label="Original price (৳)" value={pub.originalPrice} onChange={(v) => set("originalPrice", v)} hint="Struck through while the offer runs. 0 = none." />
          <Field label="Discount label" value={pub.discountLabel} onChange={(v) => set("discountLabel", v)} placeholder="14% OFF" />
          <MoneyField
            label="Delivery charge (৳)"
            value={pub.deliveryCharge}
            onChange={(v) => set("deliveryCharge", v)}
            hint="Same for all of Bangladesh. 0 = free delivery."
            highlight
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-brand-blue-soft bg-brand-blue-tint px-4 py-3">
          <span className="text-xs font-bold uppercase tracking-wide text-brand-blue-dark">Buyer sees</span>
          <span className="text-sm text-ink">
            বইয়ের মূল্য {taka(pub.price)} + ডেলিভারি {pub.deliveryCharge > 0 ? taka(pub.deliveryCharge) : "ফ্রি"} ={" "}
            <b>মোট {taka(pub.price + pub.deliveryCharge)}</b>
            <span className="text-ink-soft"> · {deliveryLine(pub.deliveryCharge)}</span>
          </span>
        </div>
      </BlockCard>

      <BlockCard label="Offer" tone="amber" hint="drives the countdown and the discount badge">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelCls}>Offer ends (date &amp; time)</span>
            <div className="flex gap-2">
              <input
                type="datetime-local"
                className={inputCls}
                value={isoToLocalInput(pub.offerEndsAt)}
                onChange={(e) => set("offerEndsAt", localInputToIso(e.target.value))}
              />
              {pub.offerEndsAt && (
                <button
                  type="button"
                  onClick={() => set("offerEndsAt", "")}
                  className="shrink-0 rounded-lg border border-line px-3 text-xs font-semibold text-ink-soft hover:border-red-300 hover:text-red-500"
                >
                  Clear
                </button>
              )}
            </div>
            <span className="mt-1 block text-xs text-ink-faint">Empty = no timer; the page shows “অফারটি সীমিত সময়ের জন্য!” instead.</span>
          </label>
          <label className="block">
            <span className={labelCls}>After it ends</span>
            <select
              className={inputCls}
              value={pub.afterOffer}
              onChange={(e) => set("afterOffer", e.target.value === "keep" ? "keep" : "original")}
            >
              <option value="original">Show the original price{pub.originalPrice ? ` (${taka(pub.originalPrice)})` : ""}</option>
              <option value="keep">Keep {taka(pub.price)}, hide only the offer badge</option>
            </select>
          </label>
        </div>
        <label className="mt-4 flex items-center gap-3 text-sm font-medium text-ink">
          <Toggle checked={pub.showCountdown} onChange={() => set("showCountdown", !pub.showCountdown)} label="Show countdown" />
          {pub.showCountdown
            ? pub.offerEndsAt
              ? "Countdown on — the page shows the ticking timer"
              : "Countdown on — set an end date above to show the timer"
            : "Countdown off — the page shows “অফারটি সীমিত সময়ের জন্য!”"}
        </label>
        <p className="mt-2 text-xs text-ink-faint">
          Countdown off, or no end date → “অফারটি সীমিত সময়ের জন্য!” (with “শেষ হবে …” when a date is set). After the end
          date the badge, timer and message all hide themselves, so the offer is never shown as running once it has ended.
        </p>
      </BlockCard>

      <BlockCard label="Contact buttons" tone="green" hint="each tap counts in Meta as Contact">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex items-center gap-3 rounded-lg border border-line p-3">
            <Toggle checked={pub.showWhatsApp} onChange={() => set("showWhatsApp", !pub.showWhatsApp)} label="WhatsApp button" />
            <span>
              <span className="block text-sm font-semibold text-ink">WhatsApp button</span>
              <span className="block text-xs text-ink-faint">
                {contact === null ? "…" : contact.whatsapp ? contact.whatsapp : "No WhatsApp number in Settings — button stays hidden"}
              </span>
            </span>
          </label>
          <label className="flex items-center gap-3 rounded-lg border border-line p-3">
            <Toggle checked={pub.showCall} onChange={() => set("showCall", !pub.showCall)} label="Call button" />
            <span>
              <span className="block text-sm font-semibold text-ink">Call button</span>
              <span className="block text-xs text-ink-faint">
                {contact === null ? "…" : contact.phone ? contact.phone : "No phone number in Settings — button stays hidden"}
              </span>
            </span>
          </label>
        </div>
        <p className="mt-3 text-xs text-ink-faint">
          Numbers come from{" "}
          <a href="/admin/settings" className="font-semibold text-brand-blue hover:text-brand-blue-dark">
            Settings → Contact
          </a>
          .
        </p>
      </BlockCard>

      <BlockCard label="External buy link" tone="amber" hint="e.g. Rokomari">
        <label className="mb-4 flex items-center gap-3 text-sm font-medium text-ink">
          <Toggle checked={pub.showBuyLink} onChange={() => set("showBuyLink", !pub.showBuyLink)} label="Show on the book page" />
          {pub.showBuyLink ? "Shown on the book page (under the order form)" : "Hidden on the book page — the link stays saved"}
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Button label" value={pub.buyLabel} onChange={(v) => set("buyLabel", v)} placeholder="Rokomari-তে অর্ডার করুন" />
          <Field label="Link" value={pub.buyLink} onChange={(v) => set("buyLink", v)} placeholder="https://www.rokomari.com/book/…" />
        </div>
        <p className="mt-2 text-xs text-ink-faint">Keep it off during ad campaigns: buyers sent to another store can&apos;t be tracked.</p>
      </BlockCard>

      <BlockCard label="Hero">
        <div className="space-y-3">
          <Field label="Eyebrow question" textarea value={L.hero.eyebrow} onChange={(v) => setL("hero", { ...L.hero, eyebrow: v })} />
          <Field label="Intro paragraph" textarea rows={4} value={L.hero.intro} onChange={(v) => setL("hero", { ...L.hero, intro: v })} />
          <Field label="Order button label" value={L.hero.ctaLabel} onChange={(v) => setL("hero", { ...L.hero, ctaLabel: v })} />
        </div>
      </BlockCard>

      <BlockCard label="Problems" tone="green">
        <div className="space-y-3">
          <Field label="Heading" value={L.problems.heading} onChange={(v) => setL("problems", { ...L.problems, heading: v })} />
          <LineList label="Problem lines" items={L.problems.items} onChange={(v) => setL("problems", { ...L.problems, items: v })} />
          <Field label="Transition paragraph" textarea rows={3} value={L.problems.transition} onChange={(v) => setL("problems", { ...L.problems, transition: v })} />
          <Field label="Button label" value={L.problems.ctaLabel} onChange={(v) => setL("problems", { ...L.problems, ctaLabel: v })} />
        </div>
      </BlockCard>

      <BlockCard label="What the book teaches">
        <Field label="Heading" value={L.curriculum.heading} onChange={(v) => setL("curriculum", { ...L.curriculum, heading: v })} />
        <div className="mt-3 space-y-3">
          {L.curriculum.items.map((it, i) => (
            <div key={it.id} className="flex gap-3 rounded-lg border border-line p-3">
              <div className="flex-1 space-y-2">
                <Field label={`Item ${i + 1} — title`} value={it.title} onChange={(v) => setL("curriculum", { ...L.curriculum, items: L.curriculum.items.map((x) => (x.id === it.id ? { ...x, title: v } : x)) })} />
                <Field label="Description" textarea value={it.description} onChange={(v) => setL("curriculum", { ...L.curriculum, items: L.curriculum.items.map((x) => (x.id === it.id ? { ...x, description: v } : x)) })} />
              </div>
              <button type="button" onClick={() => setL("curriculum", { ...L.curriculum, items: L.curriculum.items.filter((x) => x.id !== it.id) })} className="h-fit rounded-md p-1.5 text-ink-faint hover:bg-red-50 hover:text-red-500" aria-label="Remove">
                <AdminIcon name="trash" className="h-[18px] w-[18px]" />
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setL("curriculum", { ...L.curriculum, items: [...L.curriculum.items, { id: `l-${Date.now().toString(36)}`, title: "", description: "" }] })} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:text-brand-blue-dark">
          <AdminIcon name="plus" className="h-4 w-4" /> Add item
        </button>
      </BlockCard>

      <BlockCard label="Why it's different" tone="slate">
        <div className="space-y-3">
          <Field label="Heading" value={L.whyDifferent.heading} onChange={(v) => setL("whyDifferent", { ...L.whyDifferent, heading: v })} />
          <Field label="Intro" value={L.whyDifferent.intro} onChange={(v) => setL("whyDifferent", { ...L.whyDifferent, intro: v })} />
          <LineList label="Features" items={L.whyDifferent.features} onChange={(v) => setL("whyDifferent", { ...L.whyDifferent, features: v })} />
          <Field label="Closing note" textarea value={L.whyDifferent.note} onChange={(v) => setL("whyDifferent", { ...L.whyDifferent, note: v })} />
        </div>
      </BlockCard>

      <BlockCard label="Who it's for" tone="green">
        <Field label="Heading" value={L.whoFor.heading} onChange={(v) => setL("whoFor", { ...L.whoFor, heading: v })} />
        <div className="mt-3">
          <LineList label="Audience lines" items={L.whoFor.items} onChange={(v) => setL("whoFor", { ...L.whoFor, items: v })} />
        </div>
      </BlockCard>

      <BlockCard label="Bonus" tone="amber">
        <div className="space-y-3">
          <Field label="Heading" value={L.bonus.heading} onChange={(v) => setL("bonus", { ...L.bonus, heading: v })} />
          <Field label="Description" textarea value={L.bonus.description} onChange={(v) => setL("bonus", { ...L.bonus, description: v })} />
          <LineList label="Bonus points" items={L.bonus.items} onChange={(v) => setL("bonus", { ...L.bonus, items: v })} />
        </div>
      </BlockCard>

      <BlockCard label="About the author">
        <div className="grid gap-4 lg:grid-cols-[160px_1fr]">
          <ImageField value={L.about.photo} onChange={(v) => setL("about", { ...L.about, photo: v })} label="Photo" boxClass="aspect-square w-full" />
          <div className="space-y-3">
            <Field label="Heading" value={L.about.heading} onChange={(v) => setL("about", { ...L.about, heading: v })} />
            <Field label="Name" value={L.about.name} onChange={(v) => setL("about", { ...L.about, name: v })} />
            <Field label="Bio" textarea rows={4} value={L.about.bio} onChange={(v) => setL("about", { ...L.about, bio: v })} />
          </div>
        </div>
      </BlockCard>

      <BlockCard
        label="Reader reviews"
        tone="green"
        hint="shown only with the reader's permission; the section stays hidden until one is ticked"
        action={
          <button
            type="button"
            onClick={() =>
              set("reviews", [
                ...pub.reviews,
                { id: `r-${Date.now().toString(36)}`, name: "", role: "", text: "", photo: "", permitted: false },
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-brand-green px-3 py-1.5 text-xs font-semibold text-brand-green-dark hover:bg-brand-green-tint"
          >
            <AdminIcon name="plus" className="h-3.5 w-3.5" /> Add review
          </button>
        }
      >
        {pub.reviews.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line p-5 text-center text-sm text-ink-faint">
            No reviews yet. Add real reviews from readers who received the book, with their permission. Until then the section is hidden on the page.
          </p>
        ) : (
          <div className="space-y-3">
            {pub.reviews.map((r) => {
              const setR = (patch: Partial<Review>) =>
                set("reviews", pub.reviews.map((x) => (x.id === r.id ? { ...x, ...patch } : x)));
              return (
                <div key={r.id} className="grid gap-4 rounded-lg border border-line p-4 sm:grid-cols-[96px_1fr_auto]">
                  <ImageField value={r.photo} onChange={(v) => setR({ photo: v })} label="Photo" boxClass="aspect-square w-full" />
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Reader name" value={r.name} onChange={(v) => setR({ name: v })} placeholder="পাঠকের নাম" />
                      <Field label="Profession · city" value={r.role} onChange={(v) => setR({ role: v })} placeholder="পেশা · শহর" />
                    </div>
                    <Field label="Review" textarea rows={3} value={r.text} onChange={(v) => setR({ text: v })} placeholder="পাঠকের নিজের কথায়" />
                    <label className="flex items-center gap-2 text-sm text-ink">
                      <input
                        type="checkbox"
                        checked={r.permitted}
                        onChange={(e) => setR({ permitted: e.target.checked })}
                        className="h-4 w-4 accent-brand-green"
                      />
                      The reader agreed to show this review
                      {!r.permitted && <span className="text-xs text-amber-600">(not shown until ticked)</span>}
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => set("reviews", pub.reviews.filter((x) => x.id !== r.id))}
                    className="h-fit rounded-md p-1.5 text-ink-faint hover:bg-red-50 hover:text-red-500"
                    aria-label="Remove review"
                  >
                    <AdminIcon name="trash" className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </BlockCard>

      <BlockCard label="Closing">
        <div className="space-y-3">
          <Field label="Heading" value={L.closing.heading} onChange={(v) => setL("closing", { ...L.closing, heading: v })} />
          <Field label="Body" textarea rows={4} value={L.closing.body} onChange={(v) => setL("closing", { ...L.closing, body: v })} />
          <Field label="Button label" value={L.closing.ctaLabel} onChange={(v) => setL("closing", { ...L.closing, ctaLabel: v })} />
        </div>
      </BlockCard>

      <BlockCard label="Order section" tone="amber" hint="orders land in Book Orders (Cash on Delivery)">
        <Field
          label="Confirm button label (the total is added after it)"
          value={L.order.ctaLabel}
          onChange={(v) => setL("order", { ...L.order, ctaLabel: v })}
        />
      </BlockCard>
    </div>
  );
}
