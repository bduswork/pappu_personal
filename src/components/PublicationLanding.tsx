import OrderForm from "@/components/OrderForm";
import OfferCountdown from "@/components/OfferCountdown";
import Reveal from "@/components/motion/Reveal";
import PulseLink from "@/components/motion/PulseLink";
import HeroFigure from "@/components/motion/HeroFigure";
import StickyOrderBar from "@/components/motion/StickyOrderBar";
import MetaEventOnMount from "@/components/MetaEventOnMount";
import TrackedLink from "@/components/TrackedLink";
import { RevealGroup, RevealItem } from "@/components/motion/RevealGroup";
import {
  currentPrice,
  deliveryLine,
  offerEndLabel,
  offerInfo,
  offerMessage,
  taka,
  visibleReviews,
  type Publication,
} from "@/lib/publications";
import { waLink } from "@/lib/siteSettings";
import type { MetaPixelEvent } from "@/lib/metaPixel";

const Check = () => (
  <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 text-green-600" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const icon = "h-5 w-5 shrink-0";
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const CashIcon = () => (
  <svg viewBox="0 0 24 24" className={icon} {...stroke} aria-hidden>
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <circle cx="12" cy="12" r="2.5" />
  </svg>
);
const TruckIcon = () => (
  <svg viewBox="0 0 24 24" className={icon} {...stroke} aria-hidden>
    <path d="M3 7h11v9H3z" />
    <path d="M14 10h4l3 3v3h-7" />
    <circle cx="7" cy="17.5" r="1.6" />
    <circle cx="17.5" cy="17.5" r="1.6" />
  </svg>
);
const ChatIcon = ({ className = icon }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
  </svg>
);
const PhoneIcon = ({ className = icon }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
  </svg>
);

/** Shown instead of the countdown when it is switched off in admin:
 *  "অফারটি সীমিত সময়ের জন্য!" (+ "— শেষ হবে ৭ ডিসেম্বর" when an end date is set). */
const LimitedOfferNote = ({ endsAt }: { endsAt: string }) => {
  const date = offerEndLabel(endsAt);
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white px-3.5 py-1.5 text-[13px] font-bold text-red-700 shadow-sm">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
      </span>
      অফারটি সীমিত সময়ের জন্য!{date && <> — শেষ হবে {date}</>}
    </span>
  );
};

/** Contact numbers for the page's WhatsApp / call buttons (Admin → Settings → Contact). */
export type LandingContact = { whatsapp: string; phone: string };

/** Full sales landing page for a publication (e.g. /professionism). */
export default function PublicationLanding({ pub, contact }: { pub: Publication; contact: LandingContact }) {
  const L = pub.landing;
  const now = Date.now();
  const offer = offerInfo(pub, now);
  const unitPrice = currentPrice(pub, now);
  const offerMsg = offerMessage(pub, now); // "countdown" | "limited" | "none"
  const reviews = visibleReviews(pub);
  const delivery = pub.deliveryCharge;
  const deliveryText = deliveryLine(delivery);

  // ── Meta Pixel events for the page's buttons ──
  const product = {
    content_name: pub.title,
    content_ids: [pub.slug],
    content_type: "product",
    value: unitPrice || undefined,
    currency: "BDT",
  };
  // Order buttons + starting the form → InitiateCheckout, once per page load;
  // button_location records where the reader started.
  const checkoutPixel = (button_location: string): MetaPixelEvent => ({
    event: "InitiateCheckout",
    params: { ...product, num_items: 1, button_location },
    once: true,
  });
  // External store (e.g. Rokomari) → custom event. Not a Purchase: the sale
  // happens off-site and we can't confirm it. Only shown when switched on.
  const showBuy = pub.showBuyLink && !!pub.buyLink;
  let buyHost = "";
  try {
    buyHost = showBuy ? new URL(pub.buyLink).hostname.replace(/^www\./, "") : "";
  } catch {
    /* malformed link — leave blank */
  }
  const buyOnlinePixel = (button_location: string): MetaPixelEvent => ({
    event: "OrderOnlineClick",
    custom: true,
    params: { ...product, destination: buyHost, button_location },
    once: true,
  });
  // WhatsApp / call → Contact, once per method per page load.
  const waHref = pub.showWhatsApp
    ? waLink(contact.whatsapp, `আসসালামু আলাইকুম, “${pub.title}” বইটি সম্পর্কে জানতে চাই।`)
    : "";
  const phone = (contact.phone || "").replace(/[^\d+]/g, "");
  const telHref = pub.showCall && phone ? `tel:${phone}` : "";
  const contactPixel = (method: "whatsapp" | "call", button_location: string): MetaPixelEvent => ({
    event: "Contact",
    params: { content_name: pub.title, content_ids: [pub.slug], contact_method: method, button_location },
    once: true,
    onceKey: `Contact:${method}`,
  });

  return (
    <div className="pb-24">
      {/* Meta Pixel: viewing a product/landing page */}
      <MetaEventOnMount event="ViewContent" params={product} />

      {/* Sticky order bar — appears on scroll, hides over the order form */}
      <StickyOrderBar
        cover={pub.cover}
        title={pub.title}
        price={taka(unitPrice)}
        originalPrice={offer.active ? taka(pub.originalPrice) : undefined}
        discountLabel={offer.active && pub.discountLabel ? pub.discountLabel : undefined}
        ctaLabel="অর্ডার করুন"
        pixel={checkoutPixel("sticky_bar")}
        waHref={waHref || undefined}
        waPixel={contactPixel("whatsapp", "sticky_bar")}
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
            {unitPrice > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="text-3xl font-extrabold sm:text-4xl">{taka(unitPrice)}</span>
                {offer.active && (
                  <span className="text-lg text-white/55 line-through">{taka(pub.originalPrice)}</span>
                )}
                {offer.active && pub.discountLabel && (
                  <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold uppercase tracking-wide">
                    {pub.discountLabel}
                  </span>
                )}
              </div>
            )}

            {/* Countdown to the offer end date — or, when the countdown is
                switched off in admin, the "limited time" line instead */}
            {offerMsg === "countdown" && (
              <div className="mt-5">
                <OfferCountdown endsAt={pub.offerEndsAt} />
              </div>
            )}
            {offerMsg === "limited" && (
              <div className="mt-4">
                <LimitedOfferNote endsAt={pub.offerEndsAt} />
              </div>
            )}

            <div className="mt-6">
              <PulseLink href="#order" className="w-full sm:w-auto" pixel={checkoutPixel("hero")}>
                {L.hero.ctaLabel}
              </PulseLink>
            </div>

            {/* Trust lines */}
            <ul className="mt-6 space-y-3 text-sm text-white sm:text-[15px]">
              <li className="flex items-center gap-2.5">
                <CashIcon />
                <span>
                  <b>Cash on Delivery</b> — বই হাতে পেয়ে টাকা দিন
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <TruckIcon />
                <span>{deliveryText}</span>
              </li>
              {waHref && (
                <li className="flex items-center gap-2.5">
                  <ChatIcon />
                  <span>
                    প্রশ্ন আছে?{" "}
                    <TrackedLink
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      pixel={contactPixel("whatsapp", "hero")}
                      className="font-bold text-white underline underline-offset-2 hover:text-white/85"
                    >
                      WhatsApp-এ জিজ্ঞেস করুন
                    </TrackedLink>
                  </span>
                </li>
              )}
            </ul>
          </Reveal>
          {/* Hero image — framed portrait / cover */}
          <Reveal delay={0.15}>
            <HeroFigure
              cover={pub.cover}
              title={pub.title}
              discountLabel={offer.active && pub.discountLabel ? pub.discountLabel : undefined}
            />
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

        {/* ── Reader reviews (only real ones, shown with the reader's permission) ── */}
        {reviews.length > 0 && (
          <section className="mt-14 sm:mt-16">
            <Reveal>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">পাঠকেরা যা বলছেন</h2>
            </Reveal>
            <RevealGroup className="mt-6 grid gap-4 sm:grid-cols-2">
              {reviews.map((r) => (
                <RevealItem key={r.id}>
                  <figure className="h-full rounded-2xl border border-line bg-white p-5 sm:p-6">
                    <svg viewBox="0 0 24 24" className="h-7 w-7 text-brand-blue-soft" fill="currentColor" aria-hidden>
                      <path d="M4 11h5v8H3v-6c0-4 2-6 6-7v2c-2 .6-3 1.6-3 3zm11 0h5v8h-6v-6c0-4 2-6 6-7v2c-2 .6-3 1.6-3 3z" />
                    </svg>
                    <blockquote className="mt-2 whitespace-pre-line leading-relaxed text-ink-soft">{r.text}</blockquote>
                    <figcaption className="mt-4 flex items-center gap-3">
                      {r.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={r.photo} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
                      ) : (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 font-extrabold text-ink-faint">
                          {(r.name || "?").slice(0, 1)}
                        </span>
                      )}
                      <div className="min-w-0">
                        {r.name && <div className="text-sm font-bold text-ink">{r.name}</div>}
                        {r.role && <div className="text-xs text-ink-soft">{r.role}</div>}
                      </div>
                    </figcaption>
                  </figure>
                </RevealItem>
              ))}
            </RevealGroup>
          </section>
        )}

        {/* ── Closing ──────────────────────────────── */}
        <section className="mt-14 text-center sm:mt-16">
          <Reveal>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{L.closing.heading}</h2>
            <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-ink-soft">{L.closing.body}</p>
            <div className="mt-6 flex flex-col items-center gap-3">
              <PulseLink href="#order" className="w-full sm:w-auto" pixel={checkoutPixel("closing")}>
                {L.closing.ctaLabel}
              </PulseLink>
              {offerMsg === "countdown" && <OfferCountdown endsAt={pub.offerEndsAt} variant="pill" />}
              {offerMsg === "limited" && <LimitedOfferNote endsAt={pub.offerEndsAt} />}
            </div>
          </Reveal>
        </section>

        {/* ── Order ────────────────────────────────── */}
        <section id="order" className="mt-14 scroll-mt-20 sm:mt-16">
          {/* Cash on Delivery form — the one way to order on this page */}
          <Reveal>
            <div className="mx-auto max-w-lg rounded-3xl border-2 border-red-500 bg-red-50 p-5 shadow-sm sm:p-8">
              <div className="text-center">
                <span className="inline-block rounded-full bg-red-600 px-4 py-1 text-xs font-extrabold uppercase tracking-wide text-white">
                  Cash on Delivery
                </span>
                <h2 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-red-700 sm:text-3xl">
                  এখানেই Cash on Delivery-তে অর্ডার করুন
                </h2>
                <p className="mt-2 text-sm font-semibold text-ink-soft">নিচের ফর্মটি পূরণ করুন — {deliveryText}।</p>
              </div>
              <div className="mt-5">
                <OrderForm
                  publicationSlug={pub.slug}
                  publicationTitle={pub.title}
                  ctaLabel={L.order.ctaLabel || "অর্ডার নিশ্চিত করুন"}
                  unitPrice={unitPrice}
                  deliveryCharge={delivery}
                  startPixel={checkoutPixel("form")}
                />
              </div>
            </div>
          </Reveal>

          {/* Questions? WhatsApp / call (numbers from Admin → Settings → Contact) */}
          {(waHref || telHref) && (
            <Reveal>
              <div className="mx-auto mt-5 max-w-lg rounded-3xl border border-line bg-white p-5 text-center sm:p-6">
                <p className="text-base font-extrabold text-ink">অর্ডার নিয়ে কোনো প্রশ্ন?</p>
                <p className="mt-1 text-sm text-ink-soft">সরাসরি আমাদের সাথে কথা বলুন</p>
                <div className={`mt-4 grid gap-3 ${waHref && telHref ? "grid-cols-2" : "grid-cols-1"}`}>
                  {waHref && (
                    <TrackedLink
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      pixel={contactPixel("whatsapp", "help_box")}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-green-700 px-4 text-[15px] font-bold text-white transition-colors hover:bg-green-800"
                    >
                      <ChatIcon /> WhatsApp
                    </TrackedLink>
                  )}
                  {telHref && (
                    <TrackedLink
                      href={telHref}
                      pixel={contactPixel("call", "help_box")}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-brand-blue-dark px-4 text-[15px] font-bold text-brand-blue-dark transition-colors hover:bg-brand-blue-tint"
                    >
                      <PhoneIcon /> কল করুন
                    </TrackedLink>
                  )}
                </div>
              </div>
            </Reveal>
          )}

          {/* External store — only when switched on in admin (off during ad campaigns) */}
          {showBuy && (
            <p className="mx-auto mt-5 max-w-lg text-center text-sm text-ink-soft">
              অথবা অনলাইনে:{" "}
              <TrackedLink
                href={pub.buyLink}
                target="_blank"
                rel="noopener noreferrer"
                pixel={buyOnlinePixel("order_section")}
                className="font-bold text-brand-blue-dark underline underline-offset-2"
              >
                {pub.buyLabel || "Order online"}
              </TrackedLink>
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
