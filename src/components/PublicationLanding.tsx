import OrderForm from "@/components/OrderForm";
import Reveal from "@/components/motion/Reveal";
import PulseLink from "@/components/motion/PulseLink";
import HeroFigure from "@/components/motion/HeroFigure";
import StickyOrderBar from "@/components/motion/StickyOrderBar";
import MetaEventOnMount from "@/components/MetaEventOnMount";
import TrackedLink from "@/components/TrackedLink";
import { RevealGroup, RevealItem } from "@/components/motion/RevealGroup";
import type { Publication } from "@/lib/publications";
import type { MetaPixelEvent } from "@/lib/metaPixel";

const Check = () => (
  <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 text-green-600" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Small urgency pill used under the main CTAs (reads well on light or dark). */
const OfferNote = ({ className = "" }: { className?: string }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-red-600 shadow-sm ring-1 ring-red-200 ${className}`}
  >
    <span className="relative flex h-1.5 w-1.5">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
    </span>
    সীমিত সময়ের অফার · Limited Time
  </span>
);

/** Full sales landing page for a publication (e.g. /professionism). */
export default function PublicationLanding({ pub }: { pub: Publication }) {
  const L = pub.landing;
  // Numeric unit price for Meta Pixel value (parsed from the display price;
  // undefined if the price uses non-ASCII digits).
  const unitPrice = Number((pub.price || "").replace(/[^\d.]/g, "")) || undefined;

  // ── Meta Pixel events for the page's buttons ──
  const product = {
    content_name: pub.title,
    content_ids: [pub.slug],
    content_type: "product",
    value: unitPrice,
    currency: "BDT",
  };
  // "Order" buttons (scroll to the COD form) → InitiateCheckout, once per page
  // load; button_location records which button the reader clicked first.
  const checkoutPixel = (button_location: string): MetaPixelEvent => ({
    event: "InitiateCheckout",
    params: { ...product, num_items: 1, button_location },
    once: true,
  });
  // External "order online" buttons (e.g. Rokomari) → custom event. Not a
  // Purchase: the sale happens off-site and we can't confirm it.
  let buyHost = "";
  try {
    buyHost = pub.buyLink ? new URL(pub.buyLink).hostname.replace(/^www\./, "") : "";
  } catch {
    /* malformed link — leave blank */
  }
  const buyOnlinePixel = (button_location: string): MetaPixelEvent => ({
    event: "OrderOnlineClick",
    custom: true,
    params: { ...product, destination: buyHost, button_location },
    once: true,
  });

  return (
    <div className="pb-24">
      {/* Meta Pixel: viewing a product/landing page */}
      <MetaEventOnMount event="ViewContent" params={product} />


      {/* Sticky order bar — appears on scroll, hides over the order form */}
      <StickyOrderBar
        cover={pub.cover}
        title={pub.title}
        price={pub.price}
        originalPrice={pub.originalPrice}
        discountLabel={pub.discountLabel}
        ctaLabel={L.hero.ctaLabel || "অর্ডার করুন"}
        pixel={checkoutPixel("sticky_bar")}
      />

      {/* ── Hero ───────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-blue-dark via-brand-blue to-indigo-700 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1fr_320px] lg:gap-10 lg:px-12 lg:py-20">
          <Reveal>
            <p className="text-lg font-semibold leading-relaxed text-white/95 sm:text-2xl">
              {L.hero.eyebrow}
            </p>
            <p className="mt-5 max-w-2xl leading-relaxed text-white/80">{L.hero.intro}</p>
            <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              “{pub.title}”
            </h1>
            {pub.subtitle && <p className="mt-2 text-base text-white/90 sm:text-lg">{pub.subtitle}</p>}
            <p className="mt-2 text-sm text-white/70">
              {pub.author && <>লেখক: {pub.author}</>}
              {pub.publisher && <> · প্রকাশক: {pub.publisher}</>}
            </p>

            {/* Price */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="text-3xl font-extrabold">{pub.price}</span>
              {pub.originalPrice && (
                <span className="text-lg text-white/50 line-through">{pub.originalPrice}</span>
              )}
              {pub.discountLabel && (
                <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold uppercase tracking-wide">
                  {pub.discountLabel}
                </span>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <PulseLink href="#order" className="w-full sm:w-auto" pixel={checkoutPixel("hero")}>
                {L.hero.ctaLabel}
              </PulseLink>
              {pub.buyLink && (
                <TrackedLink
                  href={pub.buyLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  pixel={buyOnlinePixel("hero")}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/40 bg-white/10 px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-white/20 sm:w-auto"
                >
                  {pub.buyLabel || "Order online"}
                </TrackedLink>
              )}
            </div>
            <div className="mt-4">
              <OfferNote />
            </div>
            {pub.deliveryNote && <p className="mt-3 text-sm text-white/70">{pub.deliveryNote}</p>}
          </Reveal>

          {/* Hero image — framed portrait / cover */}
          <Reveal delay={0.15}>
            <HeroFigure cover={pub.cover} title={pub.title} discountLabel={pub.discountLabel} />
          </Reveal>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-5 sm:px-6 lg:px-12">
        {/* ── Problems ─────────────────────────────── */}
        <section className="mt-14 sm:mt-16">
          <Reveal>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {L.problems.heading}
            </h2>
          </Reveal>
          <RevealGroup className="mt-6 grid gap-3 sm:grid-cols-2">
            {L.problems.items.map((it, i) => (
              <RevealItem key={i} className="flex gap-2.5 rounded-xl border border-line bg-white p-4 text-ink-soft">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                  </svg>
                </span>
                <span>{it}</span>
              </RevealItem>
            ))}
          </RevealGroup>
          {L.problems.transition && (
            <Reveal>
              <p className="mt-6 rounded-2xl bg-brand-blue-tint p-5 text-lg leading-relaxed text-ink sm:p-6">
                {L.problems.transition}
              </p>
            </Reveal>
          )}
          <div className="mt-6">
            <PulseLink href="#order" className="w-full sm:w-auto" pixel={checkoutPixel("problems")}>
              {L.problems.ctaLabel}
            </PulseLink>
          </div>
        </section>

        {/* ── Curriculum ───────────────────────────── */}
        <section className="mt-14 sm:mt-16">
          <Reveal>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {L.curriculum.heading}
            </h2>
          </Reveal>
          <RevealGroup className="mt-6 grid gap-4 sm:grid-cols-2">
            {L.curriculum.items.map((it, i) => (
              <RevealItem key={it.id} className="rounded-2xl border border-line bg-white p-6 transition-shadow hover:shadow-md">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-green-soft text-sm font-extrabold text-brand-green-dark">
                  {i + 1}
                </span>
                <h3 className="mt-3 text-lg font-extrabold tracking-tight text-ink">{it.title}</h3>
                {it.description && <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{it.description}</p>}
              </RevealItem>
            ))}
          </RevealGroup>
        </section>

        {/* ── Why different ────────────────────────── */}
        <section className="mt-14 rounded-3xl bg-ink p-6 text-white sm:mt-16 sm:p-10">
          <Reveal>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{L.whyDifferent.heading}</h2>
            {L.whyDifferent.intro && <p className="mt-3 text-white/80">{L.whyDifferent.intro}</p>}
          </Reveal>
          <RevealGroup className="mt-6 grid gap-3 sm:grid-cols-2">
            {L.whyDifferent.features.map((f, i) => (
              <RevealItem key={i} className="flex gap-2.5">
                <Check />
                <span className="text-white/90">{f}</span>
              </RevealItem>
            ))}
          </RevealGroup>
          {L.whyDifferent.note && (
            <Reveal>
              <p className="mt-6 text-white/75">{L.whyDifferent.note}</p>
            </Reveal>
          )}
        </section>

        {/* ── Who for ──────────────────────────────── */}
        <section className="mt-14 sm:mt-16">
          <Reveal>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{L.whoFor.heading}</h2>
          </Reveal>
          <RevealGroup className="mt-6 grid gap-3 sm:grid-cols-2">
            {L.whoFor.items.map((it, i) => (
              <RevealItem key={i} className="flex gap-2.5 text-ink-soft">
                <Check />
                <span>{it}</span>
              </RevealItem>
            ))}
          </RevealGroup>
        </section>

        {/* ── Bonus ────────────────────────────────── */}
        <section className="mt-14 rounded-3xl border-2 border-dashed border-brand-green bg-brand-green-tint p-6 sm:mt-16 sm:p-10">
          <Reveal>
            <span className="inline-block rounded-full bg-brand-green px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
              Bonus
            </span>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{L.bonus.heading}</h2>
            {L.bonus.description && <p className="mt-3 text-ink-soft">{L.bonus.description}</p>}
          </Reveal>
          <RevealGroup className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {L.bonus.items.map((it, i) => (
              <RevealItem key={i} className="flex gap-2.5 text-ink-soft">
                <Check />
                <span>{it}</span>
              </RevealItem>
            ))}
          </RevealGroup>
        </section>

        {/* ── About author ────────────────────────── */}
        <section className="mt-14 sm:mt-16">
          <Reveal>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{L.about.heading}</h2>
            <div className="mt-6 flex flex-col gap-5 rounded-2xl border border-line bg-white p-6 sm:flex-row sm:gap-6 sm:p-7">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-100">
                {L.about.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={L.about.photo} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-2xl font-extrabold text-ink-faint">
                    {(L.about.name || "A").slice(0, 1)}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-extrabold tracking-tight text-ink">{L.about.name}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{L.about.bio}</p>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ── Closing ──────────────────────────────── */}
        <section className="mt-14 text-center sm:mt-16">
          <Reveal>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{L.closing.heading}</h2>
            <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-ink-soft">{L.closing.body}</p>
            <div className="mt-6 flex flex-col items-center gap-2">
              <PulseLink href="#order" className="w-full sm:w-auto" pixel={checkoutPixel("closing")}>
                {L.closing.ctaLabel}
              </PulseLink>
              <OfferNote />
            </div>
          </Reveal>
        </section>

        {/* ── Order ────────────────────────────────── */}
        <section id="order" className="mt-14 scroll-mt-20 sm:mt-16">
          {/* Cash on Delivery form — the primary way to order (on top) */}
          <Reveal>
            <div className="mx-auto max-w-lg rounded-3xl border-2 border-red-500 bg-red-50 p-6 text-center shadow-sm sm:p-8">
              <span className="inline-block rounded-full bg-red-600 px-4 py-1 text-xs font-extrabold uppercase tracking-wide text-white">
                Cash on Delivery
              </span>
              <h2 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-red-700 sm:text-3xl">
                এখানেই Cash on Delivery-তে অর্ডার করুন
              </h2>
              <p className="mt-2 text-sm font-semibold text-ink-soft">
                নিচের ফর্মটি পূরণ করুন — সারা বাংলাদেশে ডেলিভারি।
              </p>
              <div className="mt-5 text-left">
                <OrderForm
                  publicationSlug={pub.slug}
                  publicationTitle={pub.title}
                  ctaLabel={L.order.ctaLabel || "অর্ডার নিশ্চিত করুন"}
                  unitPrice={unitPrice}
                />
              </div>
            </div>
          </Reveal>

          {/* Price summary + online (Rokomari) option — below */}
          <Reveal>
            <div className="mx-auto mt-6 max-w-lg rounded-3xl bg-gradient-to-br from-red-600 to-red-700 p-6 text-center text-white sm:p-8">
              <h3 className="text-xl font-extrabold tracking-tight sm:text-2xl">{L.order.heading}</h3>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-sm font-semibold">
                <span>
                  বইয়ের মূল্য: {pub.price}
                  {pub.originalPrice && <span className="ml-2 text-white/60 line-through">{pub.originalPrice}</span>}
                </span>
                {pub.deliveryCharge && <span>Delivery Charge: {pub.deliveryCharge}</span>}
              </div>
              {L.order.paymentNote && <p className="mt-2 text-sm text-white/85">{L.order.paymentNote}</p>}
              {pub.buyLink && (
                <>
                  <p className="mt-4 text-sm font-semibold text-white/85">— অথবা অনলাইনে —</p>
                  <TrackedLink
                    href={pub.buyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    pixel={buyOnlinePixel("order_section")}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-6 py-3 text-sm font-bold text-red-700 transition-colors hover:bg-white/90"
                  >
                    {pub.buyLabel || "Order online"}
                  </TrackedLink>
                </>
              )}
            </div>
          </Reveal>
        </section>
      </div>
    </div>
  );
}
