/**
 * Publications — books/works listed on /publications, each with its own sales
 * landing page at /<slug> (e.g. /professionism). Stored in the `settings` table
 * under key "publications" as JSON (an array). Publish status uses the shared
 * pageStatus system, keyed by the landing href ("/<slug>") and "/publications".
 * (Client-safe: no Prisma here.)
 */

import { asciiDigits } from "./bdMobile";

/** Delivery charge (৳) when none is stored — Steadfast Pick-n-Drop, all of Bangladesh. */
export const DEFAULT_DELIVERY_CHARGE = 80;

export type LearnItem = { id: string; title: string; description: string };

export type PublicationLanding = {
  hero: {
    eyebrow: string; // the provocative question
    intro: string; // paragraph above the title
    ctaLabel: string;
  };
  problems: { heading: string; items: string[]; transition: string; ctaLabel: string };
  curriculum: { heading: string; items: LearnItem[] };
  whyDifferent: { heading: string; intro: string; features: string[]; note: string };
  whoFor: { heading: string; items: string[] };
  about: { heading: string; name: string; bio: string; photo: string };
  bonus: { heading: string; description: string; items: string[] };
  order: { heading: string; paymentNote: string; ctaLabel: string };
  closing: { heading: string; body: string; ctaLabel: string };
};

/** A real reader's review. Only shown when `permitted` (the reader agreed). */
export type Review = {
  id: string;
  name: string;
  role: string; // e.g. "Engineer · Dhaka"
  text: string;
  photo: string;
  permitted: boolean;
};

/** What the page shows once the offer end date has passed. */
export type AfterOffer = "original" | "keep";

export type Publication = {
  id: string;
  slug: string;
  title: string;
  subtitle: string; // tagline under the title
  author: string;
  publisher: string; // e.g. কেন্দ্রবিন্দু
  category: string; // e.g. প্রফেশনাল, জার্নাল ও রেফারেন্স
  cover: string; // book cover image
  price: number; // ৳, selling price (e.g. 602)
  originalPrice: number; // ৳, struck-through price while the offer runs (0 = none)
  discountLabel: string; // e.g. "14% OFF"
  deliveryCharge: number; // ৳ per order, same for all of Bangladesh (0 = free delivery)
  deliveryNote: string; // legacy free text — kept in the data, no longer shown
  offerEndsAt: string; // ISO date-time the offer ends ("" = no end date, no countdown)
  afterOffer: AfterOffer; // after offerEndsAt: "original" price or "keep" the offer price
  showCountdown: boolean; // countdown to offerEndsAt on the page
  showWhatsApp: boolean; // WhatsApp buttons (number from Settings → Contact)
  showCall: boolean; // call button (phone from Settings → Contact)
  showBuyLink: boolean; // external store button (e.g. Rokomari) on the page
  buyLink: string; // external store link (e.g. Rokomari) — kept even while hidden
  buyLabel: string; // label for the external buy button
  shortDescription: string; // used on the /publications list row
  reviews: Review[];
  landing: PublicationLanding;
};

export type PublicationsData = { publications: Publication[] };

/** URL-safe slug (keeps latin only; falls back to a generated id). */
export function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "publication"
  );
}

// ── The seeded "Professionism" book ────────────────────────────────────────
const PROFESSIONISM_LANDING: PublicationLanding = {
  hero: {
    eyebrow:
      "আপনি কি সত্যিই একজন পেশাজীবী— নাকি শুধু একটি পেশাজীবী পদবি ধারণ করছেন?",
    intro:
      "ডিগ্রি, চাকরি বা অভিজ্ঞতা থাকলেই একজন মানুষ প্রকৃত পেশাজীবী হয়ে ওঠে না। প্রকৃত পেশাদারিত্ব প্রকাশ পায়— সততা, প্রতিশ্রুতি, দক্ষতা, যোগাযোগ এবং ধারাবাহিকতার মাধ্যমে। বাংলাদেশ, যুক্তরাষ্ট্র, চীন, ভারত ও আফ্রিকায় ১৯+ বছরের আন্তর্জাতিক অভিজ্ঞতার আলোকে লেখা বাংলা বই।",
    ctaLabel: "এখনই বইটি অর্ডার করুন",
  },
  problems: {
    heading: "আপনার Career-এ কি এসব সমস্যা হচ্ছে?",
    items: [
      "কঠোর পরিশ্রম করেও প্রত্যাশিত উন্নতি হচ্ছে না",
      "কাজ শুরু করলেও শেষ করতে পারছেন না",
      "Deadline বারবার Miss হচ্ছে",
      "অভিজ্ঞতা বাড়ছে, কিন্তু দক্ষতা বাড়ছে না",
      "Promotion বা Recognition পাচ্ছেন না",
      "Motivation ছাড়া কাজ ধরে রাখতে পারছেন না",
      "AI ও নতুন Technology নিয়ে অনিশ্চয়তায় আছেন",
      "চাকরি হারালে কী করবেন, তা জানেন না",
    ],
    transition:
      "সমস্যাটি হয়তো আপনার Talent-এ নয়। সমস্যাটি হতে পারে আপনার— Mindset, Work Culture, Professional Behaviour এবং Preparation-এ। “প্রফেশনইজম” বইটি আপনাকে নিজের কাজ, দায়িত্ব, দক্ষতা এবং ভবিষ্যৎকে নতুনভাবে দেখতে সাহায্য করবে।",
    ctaLabel: "আমি পরিবর্তন শুরু করতে চাই",
  },
  curriculum: {
    heading: "এই বইটি আপনাকে কী শেখাবে?",
    items: [
      { id: "l1", title: "সততা ও নৈতিকতা", description: "কীভাবে নিজের কথা, সিদ্ধান্ত ও কাজের মধ্যে সামঞ্জস্য তৈরি করবেন।" },
      { id: "l2", title: "প্রতিশ্রুতি ও সময়সীমা", description: "যা বলবেন তা করা এবং সম্ভব না হলে সময়মতো জানানো।" },
      { id: "l3", title: "দক্ষতা ও ধারাবাহিক শিক্ষা", description: "শুধু অভিজ্ঞতার বছর নয়— বাস্তব Market Value তৈরি করা।" },
      { id: "l4", title: "Professional Communication", description: "Client, Team ও Management-এর সঙ্গে স্পষ্ট ও বিশ্বাসযোগ্য যোগাযোগ।" },
      { id: "l5", title: "Career Growth ও Leadership", description: "নিজেকে বড় দায়িত্ব ও নেতৃত্বের জন্য প্রস্তুত করা।" },
      { id: "l6", title: "AI-এর যুগে প্রস্তুতি", description: "পরিবর্তিত কর্মবাজারে প্রাসঙ্গিক থাকা এবং নতুন দক্ষতা গড়ে তোলা।" },
    ],
  },
  whyDifferent: {
    heading: "কেন “প্রফেশনইজম” আলাদা?",
    intro: "এটি শুধু একটি Motivational Book নয়। এই বইয়ে রয়েছে—",
    features: [
      "৫৮টি Practical Chapter",
      "বাস্তব Professional Experience ও Case Study",
      "Career অবক্ষয়ের কারণ ও প্রতিকার",
      "Personal Branding ও Networking",
      "Career Change ও ১০ বছরের Roadmap",
      "AI-এর যুগে Survival Strategy",
      "Self-Assessment Worksheet",
      "৩০ দিনের Professional Development Challenge",
    ],
    note: "বইটি পেশাদারিত্বকে কেবল চাকরির বিষয় হিসেবে নয়, বরং মানুষের পরিচয়, চরিত্র এবং জীবনদর্শন হিসেবে উপস্থাপন করে।",
  },
  whoFor: {
    heading: "বইটি কার জন্য?",
    items: [
      "শিক্ষার্থী ও নতুন Graduate",
      "চাকরিজীবী ও Manager",
      "উদ্যোক্তা ও Business Owner",
      "Freelancer ও Consultant",
      "Engineer, Doctor ও Technical Professional",
      "Career Growth বা Career Change করতে চান এমন ব্যক্তি",
      "ভবিষ্যতের কর্মবাজারের জন্য প্রস্তুত হতে চান যারা",
    ],
  },
  about: {
    heading: "লেখক সম্পর্কে",
    name: "এ বি এম ওয়াহিদুজ্জামান",
    bio: "তথ্যপ্রযুক্তি, টেলিযোগাযোগ, Utility এবং অন্যান্য খাতে ১৯ বছরের বেশি Professional Experience। বাংলাদেশের পাশাপাশি যুক্তরাষ্ট্র, চীন, ভারত, উগান্ডা, সৌদি আরব ও মিয়ানমারসহ বিভিন্ন আন্তর্জাতিক কর্মপরিবেশে কাজ করার বাস্তব অভিজ্ঞতা থেকে বইটি লেখা হয়েছে।",
    photo: "",
  },
  bonus: {
    heading: "বিশেষ Bonus",
    description:
      "বইটি অর্ডার করলেই পাবেন Exclusive 3-Day “One Focus” Session সম্পূর্ণ ফ্রি। এই Session-এ আপনি শিখবেন—",
    items: [
      "আপনার সবচেয়ে গুরুত্বপূর্ণ Goal নির্ধারণ",
      "Distraction কমানো",
      "Goal-কে Action Plan-এ রূপান্তর",
      "Consistency ও Accountability তৈরি",
    ],
  },
  order: {
    heading: "আজই “প্রফেশনইজম” বইটি অর্ডার করুন",
    paymentNote: "Payment: আপাতত Cash on Delivery (COD) — সারা বাংলাদেশে ডেলিভারি।",
    ctaLabel: "এখনই অর্ডার করুন",
  },
  closing: {
    heading: "আপনি কোন পথটি বেছে নেবেন?",
    body:
      "একই ভুল, একই অজুহাত এবং একই জায়গায় আটকে থাকবেন? নাকি নিজের Career, Skill এবং Professional Identity-এর দায়িত্ব নিজে নেবেন? পরিবর্তন একদিনে আসে না। কিন্তু পরিবর্তন শুরু হতে পারে একটি সিদ্ধান্ত থেকে। পেশা শুধু আপনার জীবিকা নয়— এটি আপনার পরিচয়, দায়িত্ব এবং ভবিষ্যৎ। নিজেকে শুধু একজন কর্মী নয়, একজন বিশ্বাসযোগ্য, দক্ষ ও সত্যিকারের পেশাজীবী হিসেবে গড়ে তুলুন।",
    ctaLabel: "“প্রফেশনইজম” বইটি এখনই সংগ্রহ করুন",
  },
};

export const DEFAULT_PUBLICATIONS: Publication[] = [
  {
    id: "pub-professionism",
    slug: "professionism",
    title: "প্রফেশনইজম",
    subtitle: "আধুনিক কর্মসংস্কৃতির মুখোশের আড়ালে অজানা সত্য",
    author: "এ বি এম ওয়াহিদুজ্জামান",
    publisher: "কেন্দ্রবিন্দু",
    category: "প্রফেশনাল, জার্নাল ও রেফারেন্স",
    cover: "",
    price: 602,
    originalPrice: 700,
    discountLabel: "14% OFF",
    deliveryCharge: DEFAULT_DELIVERY_CHARGE,
    deliveryNote: "",
    offerEndsAt: "",
    afterOffer: "original",
    showCountdown: true,
    showWhatsApp: true,
    showCall: true,
    showBuyLink: false,
    buyLink: "https://www.rokomari.com/book/559822/professionism",
    buyLabel: "Rokomari-তে অর্ডার করুন",
    shortDescription:
      "“প্রফেশনইজম” একটি ভিন্নধর্মী বই, যা কাজ, পেশা এবং পেশাদারিত্বকে নতুনভাবে দেখার আহ্বান জানায় — ৫৮টি Practical Chapter, Case Study ও ৩০ দিনের Challenge সহ।",
    reviews: [],
    landing: PROFESSIONISM_LANDING,
  },
];

// ── money, offer and delivery helpers (used by the page, the API and admin) ──

/** "৳602", "৳1,204" — ASCII digits, as on the rest of the site. */
export function taka(n: number): string {
  return `৳${Math.round(n).toLocaleString("en-US")}`;
}

export type OfferInfo = {
  hasDiscount: boolean; // originalPrice above price
  endsAtMs: number | null; // offer end, if one is set
  ended: boolean; // the end date has passed
  active: boolean; // discount is running now → show strike-through + badge
};

export function offerInfo(p: Publication, nowMs: number): OfferInfo {
  const hasDiscount = p.price > 0 && p.originalPrice > p.price;
  const t = p.offerEndsAt ? Date.parse(p.offerEndsAt) : NaN;
  const endsAtMs = Number.isFinite(t) ? t : null;
  const ended = endsAtMs !== null && nowMs >= endsAtMs;
  return { hasDiscount, endsAtMs, ended, active: hasDiscount && !ended };
}

/** The unit price a buyer pays at `nowMs` (offer price, or the original after it ends). */
export function currentPrice(p: Publication, nowMs: number): number {
  const o = offerInfo(p, nowMs);
  if (o.hasDiscount && o.ended && p.afterOffer === "original") return p.originalPrice;
  return p.price;
}

/** Whether to show the countdown right now. */
export function showsCountdown(p: Publication, nowMs: number): boolean {
  const o = offerInfo(p, nowMs);
  return p.showCountdown && o.active && o.endsAtMs !== null;
}

/**
 * Which offer message the page shows while the discount runs:
 *  - "countdown": countdown switched on and an end date set → the ticking timer
 *  - "limited":   countdown switched off (or no end date) → "অফারটি সীমিত সময়ের জন্য!"
 *  - "none":      no discount, or the offer has ended
 */
export type OfferMessage = "countdown" | "limited" | "none";
export function offerMessage(p: Publication, nowMs: number): OfferMessage {
  if (!offerInfo(p, nowMs).active) return "none";
  return showsCountdown(p, nowMs) ? "countdown" : "limited";
}

/** "৭ ডিসেম্বর" — an offer end date in Bangladesh time ("" if none/invalid). */
export function offerEndLabel(iso: string): string {
  if (!iso || !Number.isFinite(Date.parse(iso))) return "";
  try {
    return new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "long", timeZone: "Asia/Dhaka" }).format(
      new Date(iso)
    );
  } catch {
    return "";
  }
}

/** "সারা বাংলাদেশে ডেলিভারি চার্জ ৳80" / "সারা বাংলাদেশে ফ্রি ডেলিভারি". */
export function deliveryLine(charge: number): string {
  return charge > 0 ? `সারা বাংলাদেশে ডেলিভারি চার্জ ${taka(charge)}` : "সারা বাংলাদেশে ফ্রি ডেলিভারি";
}

/** Reviews a page may show: the reader agreed, and there is text. */
export function visibleReviews(p: Publication): Review[] {
  return p.reviews.filter((r) => r.permitted && r.text.trim());
}

// ── coercion ───────────────────────────────────────────────────────────────
const str = (v: unknown, f = "") => (typeof v === "string" ? v : f);
const arr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
const bool = (v: unknown, f: boolean) => (typeof v === "boolean" ? v : f);

/** A ৳ amount from a number or a legacy display string ("৳602", "৳৬০২").
 *  Text with no digits (e.g. the old "৳[চার্জ]" placeholder) → the fallback. */
function money(v: unknown, f: number): number {
  if (typeof v === "number") return Number.isFinite(v) && v >= 0 ? v : f;
  if (typeof v === "string") {
    const n = parseFloat(asciiDigits(v).replace(/[^\d.]/g, ""));
    return Number.isFinite(n) && n >= 0 ? n : f;
  }
  return f;
}

function iso(v: unknown): string {
  const s = str(v);
  return s && Number.isFinite(Date.parse(s)) ? s : "";
}

function coerceReviews(v: unknown): Review[] {
  if (!Array.isArray(v)) return [];
  return v.map((r, i) => {
    const o = (r ?? {}) as Partial<Review>;
    return {
      id: str(o.id) || `r-${i}`,
      name: str(o.name),
      role: str(o.role),
      text: str(o.text),
      photo: str(o.photo),
      permitted: bool(o.permitted, false),
    };
  });
}

function coerceLanding(v: Partial<PublicationLanding> | undefined): PublicationLanding {
  const d = PROFESSIONISM_LANDING;
  const s = (v ?? {}) as Partial<PublicationLanding>;
  const merge = <T extends object>(base: T, over: Partial<T> | undefined): T => ({ ...base, ...(over ?? {}) });
  return {
    hero: merge(d.hero, s.hero),
    problems: {
      ...merge(d.problems, s.problems),
      items: s.problems?.items ? arr(s.problems.items) : d.problems.items,
    },
    curriculum: {
      heading: str(s.curriculum?.heading, d.curriculum.heading),
      items: Array.isArray(s.curriculum?.items)
        ? s.curriculum!.items.map((it, i) => ({
            id: str((it as LearnItem)?.id) || `l-${i}`,
            title: str((it as LearnItem)?.title),
            description: str((it as LearnItem)?.description),
          }))
        : d.curriculum.items,
    },
    whyDifferent: {
      ...merge(d.whyDifferent, s.whyDifferent),
      features: s.whyDifferent?.features ? arr(s.whyDifferent.features) : d.whyDifferent.features,
    },
    whoFor: {
      heading: str(s.whoFor?.heading, d.whoFor.heading),
      items: s.whoFor?.items ? arr(s.whoFor.items) : d.whoFor.items,
    },
    about: merge(d.about, s.about),
    bonus: {
      ...merge(d.bonus, s.bonus),
      items: s.bonus?.items ? arr(s.bonus.items) : d.bonus.items,
    },
    order: merge(d.order, s.order),
    closing: merge(d.closing, s.closing),
  };
}

function coercePublication(v: Partial<Publication>, i: number): Publication {
  return {
    id: str(v.id) || `pub-${i}`,
    slug: slugify(str(v.slug) || `publication-${i}`),
    title: str(v.title),
    subtitle: str(v.subtitle),
    author: str(v.author),
    publisher: str(v.publisher),
    category: str(v.category),
    cover: str(v.cover),
    price: money(v.price, 0),
    originalPrice: money(v.originalPrice, 0),
    discountLabel: str(v.discountLabel),
    deliveryCharge: money(v.deliveryCharge, DEFAULT_DELIVERY_CHARGE),
    deliveryNote: str(v.deliveryNote),
    offerEndsAt: iso(v.offerEndsAt),
    afterOffer: v.afterOffer === "keep" ? "keep" : "original",
    showCountdown: bool(v.showCountdown, true),
    showWhatsApp: bool(v.showWhatsApp, true),
    showCall: bool(v.showCall, true),
    showBuyLink: bool(v.showBuyLink, false),
    buyLink: str(v.buyLink),
    buyLabel: str(v.buyLabel),
    shortDescription: str(v.shortDescription),
    reviews: coerceReviews(v.reviews),
    landing: coerceLanding(v.landing),
  };
}

export function withPublicationsDefaults(value: unknown): PublicationsData {
  const v = (value ?? {}) as Partial<PublicationsData>;
  const publications = Array.isArray(v.publications)
    ? v.publications.map((p, i) => coercePublication(p, i))
    : DEFAULT_PUBLICATIONS;
  return { publications };
}
