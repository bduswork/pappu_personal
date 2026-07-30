"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import AdminIcon from "@/components/admin/AdminIcon";
import EditorHeader from "@/components/admin/EditorHeader";
import BlockCard from "@/components/admin/BlockCard";
import Field from "@/components/admin/Field";
import ImageField from "@/components/admin/ImageField";
import { usePageStatus } from "@/components/admin/usePageStatus";
import { withPublicationsDefaults, type Publication } from "@/lib/publications";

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
  const ps = usePageStatus(`/${slug}`);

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
            <div className="grid gap-3 sm:grid-cols-4">
              <Field label="Price" value={pub.price} onChange={(v) => set("price", v)} placeholder="৳602" />
              <Field label="Original price" value={pub.originalPrice} onChange={(v) => set("originalPrice", v)} placeholder="৳700" />
              <Field label="Discount label" value={pub.discountLabel} onChange={(v) => set("discountLabel", v)} placeholder="14% OFF" />
              <Field label="Delivery charge" value={pub.deliveryCharge} onChange={(v) => set("deliveryCharge", v)} placeholder="৳60" />
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
              <Field label="Delivery note" value={pub.deliveryNote} onChange={(v) => set("deliveryNote", v)} />
              <Field label="URL (fixed)" value={`/${slug}`} onChange={() => {}} />
            </div>
            <Field label="Short description (for the Publications list)" textarea value={pub.shortDescription} onChange={(v) => set("shortDescription", v)} />
          </div>
        </div>
      </BlockCard>

      <BlockCard label="External buy link" tone="amber" hint="e.g. Rokomari — online payment later">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Button label" value={pub.buyLabel} onChange={(v) => set("buyLabel", v)} placeholder="Rokomari-তে অর্ডার করুন" />
          <Field label="Link" value={pub.buyLink} onChange={(v) => set("buyLink", v)} placeholder="https://www.rokomari.com/book/…" />
        </div>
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

      <BlockCard label="Closing">
        <div className="space-y-3">
          <Field label="Heading" value={L.closing.heading} onChange={(v) => setL("closing", { ...L.closing, heading: v })} />
          <Field label="Body" textarea rows={4} value={L.closing.body} onChange={(v) => setL("closing", { ...L.closing, body: v })} />
          <Field label="Button label" value={L.closing.ctaLabel} onChange={(v) => setL("closing", { ...L.closing, ctaLabel: v })} />
        </div>
      </BlockCard>

      <BlockCard label="Order section" tone="amber" hint="orders land in Book Orders (Cash on Delivery)">
        <div className="space-y-3">
          <Field label="Heading" value={L.order.heading} onChange={(v) => setL("order", { ...L.order, heading: v })} />
          <Field label="Payment note" textarea value={L.order.paymentNote} onChange={(v) => setL("order", { ...L.order, paymentNote: v })} />
          <Field label="Confirm button label" value={L.order.ctaLabel} onChange={(v) => setL("order", { ...L.order, ctaLabel: v })} />
        </div>
      </BlockCard>
    </div>
  );
}
