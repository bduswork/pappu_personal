import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublications } from "@/lib/getPublications";
import { getPageStatusMap } from "@/lib/getPageStatus";
import { isPublished } from "@/lib/pageStatus";
import { currentPrice, offerInfo, taka } from "@/lib/publications";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Publications — ABM Whaiduzzaman",
  description: "Books and publications by ABM Whaiduzzaman.",
};

export default async function PublicationsPage() {
  const status = await getPageStatusMap();
  if (!isPublished(status, "/publications")) notFound();

  const list = (await getPublications()).filter((p) => isPublished(status, `/${p.slug}`));
  const now = Date.now();

  return (
    <div>
      {/* ── Banner ─────────────────────────────────── */}
      <section className="relative flex flex-col overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-blue-tint via-white to-brand-green-tint" />
        <div className="relative w-full max-w-4xl px-6 py-16 sm:py-20 lg:px-12">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-blue">
            Publications
          </p>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-brand-green sm:text-5xl">
            Books & Publications
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">
            Books written from two decades of international professional experience.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-6 py-16 lg:px-12">
        {list.length === 0 ? (
          <p className="text-ink-soft">Publications will be listed here soon.</p>
        ) : (
          <div className="space-y-6">
            {list.map((p) => (
              <article
                key={p.id}
                className="group grid gap-6 rounded-2xl border border-line bg-white p-6 transition-all hover:-translate-y-0.5 hover:shadow-lg sm:grid-cols-[160px_1fr] sm:p-7"
              >
                <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-blue to-brand-blue-dark">
                  {p.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.cover} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-10 w-10 text-white/70" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M4 5a2 2 0 0 1 2-2h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5Z" />
                      <path d="M8 3v18M18 7H9" strokeLinecap="round" />
                    </svg>
                  )}
                </div>

                <div className="min-w-0">
                  <h2 className="text-2xl font-extrabold leading-snug tracking-tight text-ink">
                    {p.title}
                  </h2>
                  {p.subtitle && <p className="mt-1 text-ink-soft">{p.subtitle}</p>}
                  <p className="mt-1 text-sm font-medium text-ink-faint">
                    {p.author && <>{p.author}</>}
                    {p.publisher && <> · {p.publisher}</>}
                  </p>
                  {p.shortDescription && (
                    <p className="mt-3 leading-relaxed text-ink-soft">{p.shortDescription}</p>
                  )}
                  {currentPrice(p, now) > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="text-xl font-extrabold text-ink">{taka(currentPrice(p, now))}</span>
                      {offerInfo(p, now).active && (
                        <span className="text-sm text-ink-faint line-through">{taka(p.originalPrice)}</span>
                      )}
                      {offerInfo(p, now).active && p.discountLabel && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-600">
                          {p.discountLabel}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/${p.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand-blue px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-dark"
                    >
                      Details
                      <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>
                    <Link
                      href={`/${p.slug}#order`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-red-700"
                    >
                      Order Now
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
