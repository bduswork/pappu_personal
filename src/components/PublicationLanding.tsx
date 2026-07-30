import OrderForm from "@/components/OrderForm";
import type { Publication } from "@/lib/publications";

const redBtn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-8 py-4 text-base font-bold uppercase tracking-wide text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-red-700";

const Check = () => (
  <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 text-green-600" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Full sales landing page for a publication (e.g. /professionism). */
export default function PublicationLanding({ pub }: { pub: Publication }) {
  const L = pub.landing;

  return (
    <div className="pb-20">
      {/* ── Hero ───────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-blue-dark via-brand-blue to-indigo-700 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 lg:grid-cols-[1fr_320px] lg:px-12 lg:py-20">
          <div>
            <p className="text-lg font-semibold leading-relaxed text-white/95 sm:text-2xl">
              {L.hero.eyebrow}
            </p>
            <p className="mt-5 max-w-2xl leading-relaxed text-white/80">{L.hero.intro}</p>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
              “{pub.title}”
            </h1>
            {pub.subtitle && <p className="mt-2 text-lg text-white/90">{pub.subtitle}</p>}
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

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href="#order" className={redBtn}>
                {L.hero.ctaLabel}
              </a>
              {pub.buyLink && (
                <a
                  href={pub.buyLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/10 px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  {pub.buyLabel || "Order online"}
                </a>
              )}
            </div>
            {pub.deliveryNote && <p className="mt-3 text-sm text-white/70">{pub.deliveryNote}</p>}
          </div>

          {/* Cover */}
          <div className="mx-auto flex aspect-[3/4] w-56 items-center justify-center overflow-hidden rounded-xl bg-white/10 shadow-2xl ring-1 ring-white/20 lg:w-full">
            {pub.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pub.cover} alt={pub.title} className="h-full w-full object-cover" />
            ) : (
              <span className="px-4 text-center text-xl font-extrabold text-white/90">{pub.title}</span>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-6 lg:px-12">
        {/* ── Problems ─────────────────────────────── */}
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {L.problems.heading}
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {L.problems.items.map((it, i) => (
              <li key={i} className="flex gap-2.5 rounded-xl border border-line bg-white p-4 text-ink-soft">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                  </svg>
                </span>
                <span>{it}</span>
              </li>
            ))}
          </ul>
          {L.problems.transition && (
            <p className="mt-6 rounded-2xl bg-brand-blue-tint p-6 text-lg leading-relaxed text-ink">
              {L.problems.transition}
            </p>
          )}
          <div className="mt-6">
            <a href="#order" className={redBtn}>
              {L.problems.ctaLabel}
            </a>
          </div>
        </section>

        {/* ── Curriculum ───────────────────────────── */}
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {L.curriculum.heading}
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {L.curriculum.items.map((it, i) => (
              <div key={it.id} className="rounded-2xl border border-line bg-white p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-green-soft text-sm font-extrabold text-brand-green-dark">
                  {i + 1}
                </span>
                <h3 className="mt-3 text-lg font-extrabold tracking-tight text-ink">{it.title}</h3>
                {it.description && <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{it.description}</p>}
              </div>
            ))}
          </div>
        </section>

        {/* ── Why different ────────────────────────── */}
        <section className="mt-16 rounded-3xl bg-ink p-8 text-white sm:p-10">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{L.whyDifferent.heading}</h2>
          {L.whyDifferent.intro && <p className="mt-3 text-white/80">{L.whyDifferent.intro}</p>}
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {L.whyDifferent.features.map((f, i) => (
              <li key={i} className="flex gap-2.5">
                <Check />
                <span className="text-white/90">{f}</span>
              </li>
            ))}
          </ul>
          {L.whyDifferent.note && <p className="mt-6 text-white/75">{L.whyDifferent.note}</p>}
        </section>

        {/* ── Who for ──────────────────────────────── */}
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{L.whoFor.heading}</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {L.whoFor.items.map((it, i) => (
              <li key={i} className="flex gap-2.5 text-ink-soft">
                <Check />
                <span>{it}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Bonus ────────────────────────────────── */}
        <section className="mt-16 rounded-3xl border-2 border-dashed border-brand-green bg-brand-green-tint p-8 sm:p-10">
          <span className="inline-block rounded-full bg-brand-green px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
            Bonus
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{L.bonus.heading}</h2>
          {L.bonus.description && <p className="mt-3 text-ink-soft">{L.bonus.description}</p>}
          <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {L.bonus.items.map((it, i) => (
              <li key={i} className="flex gap-2.5 text-ink-soft">
                <Check />
                <span>{it}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ── About author ────────────────────────── */}
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{L.about.heading}</h2>
          <div className="mt-6 flex flex-wrap gap-6 rounded-2xl border border-line bg-white p-6 sm:p-7">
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
        </section>

        {/* ── Closing ──────────────────────────────── */}
        <section className="mt-16 text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{L.closing.heading}</h2>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-ink-soft">{L.closing.body}</p>
          <div className="mt-6">
            <a href="#order" className={redBtn}>
              {L.closing.ctaLabel}
            </a>
          </div>
        </section>

        {/* ── Order ────────────────────────────────── */}
        <section id="order" className="mt-16 scroll-mt-20">
          <div className="rounded-3xl bg-gradient-to-br from-red-600 to-red-700 p-8 text-center text-white sm:p-10">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{L.order.heading}</h2>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-sm font-semibold">
              <span>
                বইয়ের মূল্য: {pub.price}
                {pub.originalPrice && <span className="ml-2 text-white/60 line-through">{pub.originalPrice}</span>}
              </span>
              {pub.deliveryCharge && <span>Delivery Charge: {pub.deliveryCharge}</span>}
            </div>
            {L.order.paymentNote && <p className="mt-2 text-sm text-white/85">{L.order.paymentNote}</p>}
            {pub.buyLink && (
              <a
                href={pub.buyLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-6 py-3 text-sm font-bold text-red-700 transition-colors hover:bg-white/90"
              >
                {pub.buyLabel || "Order online"}
              </a>
            )}
          </div>

          <div className="mx-auto mt-6 max-w-lg">
            <p className="mb-3 text-center text-sm font-semibold text-ink-faint">
              — অথবা এখানে Cash on Delivery-তে অর্ডার করুন —
            </p>
            <h3 className="mb-3 text-center text-lg font-extrabold tracking-tight text-ink">
              সংক্ষিপ্ত Order Form
            </h3>
            <OrderForm
              publicationSlug={pub.slug}
              publicationTitle={pub.title}
              ctaLabel={L.order.ctaLabel || "অর্ডার নিশ্চিত করুন"}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
