import Link from "next/link";
import AdminIcon from "@/components/admin/AdminIcon";
import { Card, PageHeader } from "@/components/admin/ui";
import type { IconName } from "@/components/admin/AdminIcon";
import { prisma } from "@/lib/prisma";
import { getPrograms } from "@/lib/getPrograms";
import { getVentures } from "@/lib/getVentures";
import { getCustomPages } from "@/lib/getCustomPages";
import { getSubscribers } from "@/lib/getSubscribers";
import { getPublications } from "@/lib/getPublications";
import { withBookOrdersDefaults } from "@/lib/bookOrders";
import { NAV_SECTIONS, GLOBAL_LINKS, pagesInSection } from "@/lib/navigation";

export const dynamic = "force-dynamic";

const QUICK: { label: string; href: string; icon: IconName }[] = [
  { label: "Manage sections", href: "/admin/sections", icon: "sections" },
  { label: "Programs & classes", href: "/admin/training", icon: "training" },
  { label: "Enrollments", href: "/admin/enrollments", icon: "enrollments" },
  { label: "Upload media", href: "/admin/media", icon: "media" },
];

/** Per-card colour themes (explicit classes so Tailwind keeps them). */
type ThemeName =
  | "blue" | "indigo" | "green" | "cyan" | "amber"
  | "rose" | "teal" | "violet" | "fuchsia" | "slate";
const THEMES: Record<ThemeName, { grad: string; border: string; tile: string; num: string }> = {
  blue: { grad: "from-sky-50", border: "border-sky-100", tile: "from-sky-400 to-sky-600", num: "text-sky-700" },
  indigo: { grad: "from-indigo-50", border: "border-indigo-100", tile: "from-indigo-400 to-indigo-600", num: "text-indigo-700" },
  green: { grad: "from-emerald-50", border: "border-emerald-100", tile: "from-emerald-400 to-emerald-600", num: "text-emerald-700" },
  cyan: { grad: "from-cyan-50", border: "border-cyan-100", tile: "from-cyan-400 to-cyan-600", num: "text-cyan-700" },
  amber: { grad: "from-amber-50", border: "border-amber-100", tile: "from-amber-400 to-amber-600", num: "text-amber-700" },
  rose: { grad: "from-rose-50", border: "border-rose-100", tile: "from-rose-400 to-rose-600", num: "text-rose-700" },
  teal: { grad: "from-teal-50", border: "border-teal-100", tile: "from-teal-400 to-teal-600", num: "text-teal-700" },
  violet: { grad: "from-violet-50", border: "border-violet-100", tile: "from-violet-400 to-violet-600", num: "text-violet-700" },
  fuchsia: { grad: "from-fuchsia-50", border: "border-fuchsia-100", tile: "from-fuchsia-400 to-fuchsia-600", num: "text-fuchsia-700" },
  slate: { grad: "from-slate-100", border: "border-slate-200", tile: "from-slate-400 to-slate-600", num: "text-slate-700" },
};

export default async function AdminDashboard() {
  // Everything here is read live from the database.
  const [
    programs,
    ventures,
    publications,
    customPages,
    subscribers,
    enrollments,
    newEnrollments,
    messages,
    newMessages,
    media,
    ordersRow,
  ] = await Promise.all([
    getPrograms(),
    getVentures(),
    getPublications(),
    getCustomPages(),
    getSubscribers(),
    prisma.enrollment.count(),
    prisma.enrollment.count({ where: { status: "NEW" } }),
    prisma.contactMessage.count(),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
    prisma.mediaAsset.count(),
    prisma.setting.findUnique({ where: { key: "bookOrders" } }),
  ]);

  const orders = withBookOrdersDefaults(ordersRow?.value).orders;
  const newOrders = orders.filter((o) => o.status === "NEW").length;

  const builtInPages =
    NAV_SECTIONS.reduce((n, s) => n + pagesInSection(s.key), 0) + GLOBAL_LINKS.length;

  const stats: {
    label: string;
    value: number;
    sub?: string;
    href: string;
    icon: IconName;
    color: ThemeName;
  }[] = [
    { label: "Sections", value: NAV_SECTIONS.length, href: "/admin/sections", icon: "sections", color: "blue" },
    {
      label: "Pages",
      value: builtInPages + customPages.length,
      sub: customPages.length > 0 ? `${customPages.length} custom` : undefined,
      href: "/admin/pages",
      icon: "pages",
      color: "indigo",
    },
    { label: "Programs", value: programs.length, href: "/admin/training", icon: "training", color: "green" },
    { label: "Ventures", value: ventures.length, href: "/admin/ventures", icon: "sections", color: "cyan" },
    { label: "Publications", value: publications.length, href: "/admin/publications", icon: "books", color: "amber" },
    {
      label: "Book Orders",
      value: orders.length,
      sub: newOrders > 0 ? `${newOrders} new` : undefined,
      href: "/admin/book-orders",
      icon: "shows",
      color: "rose",
    },
    {
      label: "Enrollments",
      value: enrollments,
      sub: newEnrollments > 0 ? `${newEnrollments} new` : undefined,
      href: "/admin/enrollments",
      icon: "enrollments",
      color: "teal",
    },
    {
      label: "Messages",
      value: messages,
      sub: newMessages > 0 ? `${newMessages} new` : undefined,
      href: "/admin/messages",
      icon: "mail",
      color: "violet",
    },
    { label: "Subscribers", value: subscribers.length, href: "/admin/subscribers", icon: "articles", color: "fuchsia" },
    { label: "Media", value: media, href: "/admin/media", icon: "media", color: "slate" },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Manage every part of the site — sidebar, pages, and content."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const t = THEMES[s.color];
          return (
            <Link key={s.label} href={s.href}>
              <Card
                className={`bg-gradient-to-br ${t.grad} to-white ${t.border} p-5 transition-all hover:-translate-y-0.5 hover:shadow-md`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${t.tile} text-white shadow-sm`}
                  >
                    <AdminIcon name={s.icon} className="h-5 w-5" />
                  </span>
                  {s.sub ? (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-700">
                      {s.sub}
                    </span>
                  ) : (
                    <AdminIcon name="external" className="h-4 w-4 text-ink-faint" />
                  )}
                </div>
                <p className={`mt-4 text-3xl font-extrabold tracking-tight ${t.num}`}>
                  {s.value}
                </p>
                <p className="text-sm font-medium text-ink-soft">{s.label}</p>
              </Card>
            </Link>
          );
        })}
      </div>

      <h2 className="mb-3 mt-10 text-xs font-bold uppercase tracking-[0.16em] text-ink-faint">
        Quick actions
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK.map((q) => (
          <Link key={q.label} href={q.href}>
            <Card className="flex items-center gap-3 p-4 transition-shadow hover:shadow-md">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-blue-tint">
                <AdminIcon name={q.icon} className="h-5 w-5 text-brand-blue" />
              </span>
              <span className="text-sm font-semibold text-ink">{q.label}</span>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
