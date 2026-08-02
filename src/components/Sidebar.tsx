"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  HOME_LINK,
  type NavLink as NavLinkType,
  type NavSection,
  type SocialLink,
  type TrainingGroup,
} from "@/lib/navigation";
import SocialIcon from "./SocialIcon";
import BrandSignature from "./BrandSignature";
import ProgramMiniBadge from "./ProgramMiniBadge";

const MotionLink = motion.create(Link);

/** Official brand colour per platform (icon sits on a white chip so it pops
 *  against the blue sidebar). */
const BRAND_COLOR: Record<SocialLink["icon"], string> = {
  x: "#000000",
  facebook: "#1877F2",
  linkedin: "#0A66C2",
  youtube: "#FF0000",
  instagram: "#E4405F",
  tiktok: "#000000",
  threads: "#000000",
};

/** Is the given href the active route (exact or nested)? */
function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

/**
 * A submenu link, monochrome style: hover and active deepen the sidebar's own
 * gradient with a translucent dark overlay (so the shade always matches the
 * blue→indigo blend behind it). No accent colour at all.
 */
function NavItem({
  link,
  active,
  onNavigate,
  prominent = false,
  trailing,
}: {
  link: NavLinkType;
  /** Kept for call-site compatibility; the frosted style needs no accent. */
  accent?: NavSection["accent"];
  active: boolean;
  onNavigate?: () => void;
  /** Larger text (like a heading) — used for the standalone global links. */
  prominent?: boolean;
  /** Optional right-aligned element (e.g. a program status badge). */
  trailing?: React.ReactNode;
}) {
  return (
    <MotionLink
      href={link.href}
      onClick={onNavigate}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      className={`group relative flex items-center gap-2 overflow-hidden rounded-md px-3 py-1.5 font-bold uppercase tracking-wide ${
        prominent ? "text-sm" : "text-[13px]"
      }`}
    >
      {active && (
        <span
          className="absolute inset-0 bg-black/25 ring-1 ring-inset ring-white/10"
          aria-hidden
        />
      )}
      {!active && (
        <motion.span
          aria-hidden
          className="absolute inset-0 origin-left bg-black/15"
          variants={{ rest: { scaleX: 0 }, hover: { scaleX: 1 } }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        />
      )}
      <span
        className={`relative z-10 min-w-0 flex-1 transition-colors duration-300 ${
          active ? "text-white" : "text-white/85 group-hover:text-white"
        }`}
      >
        {link.label}
      </span>
      {trailing && <span className="relative z-10 shrink-0">{trailing}</span>}
    </MotionLink>
  );
}

const Chevron = ({ open }: { open: boolean }) => (
  <motion.svg
    viewBox="0 0 24 24"
    className="ml-2 h-4 w-4 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    animate={{ rotate: open ? 180 : 0 }}
    transition={{ duration: 0.2 }}
  >
    <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
  </motion.svg>
);

/** Expandable "Programs and Master Classes" dropdown, listing active programs. */
function TrainingDropdown({
  group,
  onNavigate,
}: {
  group: TrainingGroup;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  // Open by default on every page (so the programs + upcoming badge always
  // catch the eye) — the user can still collapse it.
  const [open, setOpen] = useState(true);

  return (
    <div className="mt-0.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-md px-3 py-1.5 text-[13px] font-bold uppercase tracking-wide text-white/85 transition-colors hover:bg-white/10 hover:text-white"
      >
        <span className="flex-1 text-left">{group.label}</span>
        <Chevron open={open} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden pl-2.5"
          >
            {group.programs.map((p) => (
              <li key={p.href} className="mt-0.5">
                <NavItem
                  link={p}
                  accent="green"
                  active={isActive(pathname, p.href)}
                  onNavigate={onNavigate}
                  trailing={<ProgramMiniBadge startAt={p.startAt} endAt={p.endAt} />}
                />
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/** A pillar: clickable header that expands/collapses its submenu (accordion). */
function PillarAccordion({
  section,
  onNavigate,
}: {
  section: NavSection;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const hrefs = [
    ...section.links.map((l) => l.href),
    ...(section.linksAfter?.map((l) => l.href) ?? []),
    ...(section.training?.programs.map((p) => p.href) ?? []),
  ];
  const containsActive = hrefs.some((h) => isActive(pathname, h));
  const [open, setOpen] = useState(containsActive);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left transition-colors ${
          open ? "bg-black/25 ring-1 ring-inset ring-white/10" : "hover:bg-black/15"
        }`}
      >
        <span>
          <span className="block text-sm font-bold uppercase tracking-wide text-white">
            {section.title}
          </span>
          <span
            className={`block text-[11px] uppercase tracking-[0.14em] ${
              open ? "text-white/80" : "text-white/55"
            }`}
          >
            {section.tagline}
          </span>
        </span>
        <span className="text-white">
          <Chevron open={open} />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <ul className="mt-1 flex flex-col gap-0.5">
              {section.links.map((link) => (
                <li key={link.href}>
                  <NavItem
                    link={link}
                    accent={section.accent}
                    active={isActive(pathname, link.href)}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>

            {section.training && (
              <TrainingDropdown group={section.training} onNavigate={onNavigate} />
            )}

            {section.linksAfter && (
              <ul className="mt-0.5 flex flex-col gap-0.5">
                {section.linksAfter.map((link) => (
                  <li key={link.href}>
                    <NavItem
                      link={link}
                      accent={section.accent}
                      active={isActive(pathname, link.href)}
                      onNavigate={onNavigate}
                    />
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Uploaded signature image, or the built-in hand-drawn mark as a fallback. */
function BrandMark({ signature, className }: { signature?: string; className: string }) {
  if (signature) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={signature} alt="ABM Whaiduzzaman" className={`${className} object-contain object-left`} />;
  }
  return <BrandSignature className={`${className} text-white`} />;
}

function SidebarBody({
  sections,
  signature,
  social,
  globalLinks,
  onNavigate,
}: {
  sections: NavSection[];
  signature?: string;
  social: SocialLink[];
  globalLinks: NavLinkType[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col overflow-y-auto scroll-slim px-7 py-8 text-white">
      {/* Brand — uploaded signature/logo, else the built-in mark */}
      <Link href="/" onClick={onNavigate} className="block">
        <BrandMark signature={signature} className="h-12 w-auto" />
      </Link>

      {/* Home — explicit link so the logo isn't the only way back */}
      <div className="mt-6">
        <NavItem
          link={HOME_LINK}
          accent="green"
          active={pathname === HOME_LINK.href}
          onNavigate={onNavigate}
          prominent
        />
      </div>

      {/* Pillars (accordion) */}
      <nav className="mt-3 flex flex-col gap-2">
        {sections.map((section) => (
          <PillarAccordion
            key={section.key}
            section={section}
            onNavigate={onNavigate}
          />
        ))}
      </nav>

      {/* Standalone global links (Research, Global Experience, Contact) */}
      {globalLinks.length > 0 && (
        <div className="mt-4 flex flex-col gap-0.5">
          {globalLinks.map((link) => (
            <NavItem
              key={link.href}
              link={link}
              accent="green"
              active={pathname === link.href}
              onNavigate={onNavigate}
              prominent
            />
          ))}
        </div>
      )}

      {/* Search */}
      <form
        action="/search"
        className="mt-5 flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 text-white/70"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          name="q"
          placeholder="Search"
          className="w-full bg-transparent text-sm uppercase tracking-wide text-white placeholder:text-white/50 focus:outline-none"
        />
      </form>

      {/* Social — brand-coloured icons on white chips, placed right under the
          search bar (like the reference). Only platforms with a URL set in
          Settings are shown. */}
      {social.length > 0 && (
        <div className="mt-7 flex flex-wrap items-center gap-2.5">
          {social.map((s) => (
            <a
              key={s.label}
              href={s.href}
              aria-label={s.label}
              title={s.label}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-black/5 transition-transform hover:-translate-y-0.5 hover:shadow-md"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span style={{ color: BRAND_COLOR[s.icon] }}>
                <SocialIcon icon={s.icon} className="h-4.5 w-4.5" />
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Sidebar({
  sections,
  signature,
  social,
  globalLinks,
}: {
  sections: NavSection[];
  signature?: string;
  social: SocialLink[];
  globalLinks: NavLinkType[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile top bar */}
      <div className="sidebar-surface fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-white/10 px-5 py-3 lg:hidden">
        <Link href="/" aria-label="Home">
          <BrandMark signature={signature} className="h-7 w-auto" />
        </Link>
        <button
          type="button"
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
          className="rounded-md p-1.5 text-white hover:bg-white/10"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`sidebar-surface fixed inset-y-0 left-0 z-50 w-[var(--sidebar-width)] max-w-[85vw] transform transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarBody
          sections={sections}
          signature={signature}
          social={social}
          globalLinks={globalLinks}
          onNavigate={() => setOpen(false)}
        />
      </aside>
    </>
  );
}
