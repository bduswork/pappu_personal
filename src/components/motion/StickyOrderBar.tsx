"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { fireMetaEvent, type MetaPixelEvent } from "@/lib/metaPixel";

/** A slim order bar pinned to the bottom of the viewport. It appears once the
 *  reader has scrolled past the hero and hides again while the main order
 *  section (#order) is on screen (so it never covers the form). */
export default function StickyOrderBar({
  cover,
  title,
  price,
  originalPrice,
  discountLabel,
  ctaLabel,
  pixel,
  waHref,
  waPixel,
}: {
  cover?: string;
  title: string;
  price: string;
  originalPrice?: string;
  discountLabel?: string;
  ctaLabel: string;
  /** Meta Pixel event fired when the CTA is clicked. */
  pixel?: MetaPixelEvent;
  /** WhatsApp chat link (wa.me) — shows a WhatsApp button beside the CTA. */
  waHref?: string;
  /** Meta Pixel Contact event fired when the WhatsApp button is tapped. */
  waPixel?: MetaPixelEvent;
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const update = () => {
      const order = document.getElementById("order");
      const orderInView = order
        ? order.getBoundingClientRect().top < window.innerHeight * 0.9
        : false;
      setShow(window.scrollY > 520 && !orderInView);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 90 }}
          animate={{ y: 0 }}
          exit={{ y: 90 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 bottom-0 z-50 border-t border-red-200 bg-white/95 px-4 py-2.5 shadow-[0_-6px_24px_rgba(0,0,0,0.10)] backdrop-blur"
        >
          <div className="mx-auto flex max-w-4xl items-center gap-3">
            {cover && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cover}
                alt=""
                className="hidden h-12 w-9 shrink-0 rounded object-cover shadow-sm sm:block"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-ink">{title}</p>
              <p className="flex items-center gap-2 text-sm">
                <span className="font-extrabold text-red-600">{price}</span>
                {originalPrice && (
                  <span className="text-xs text-ink-faint line-through">{originalPrice}</span>
                )}
                {discountLabel && (
                  <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-red-700">
                    {discountLabel}
                  </span>
                )}
              </p>
            </div>
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => fireMetaEvent(waPixel)}
                aria-label="WhatsApp-এ প্রশ্ন করুন"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-700 text-white shadow-md transition-colors hover:bg-green-800"
              >
                <svg viewBox="0 0 24 24" className="h-5.5 w-5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
                </svg>
              </a>
            )}
            <motion.a
              href="#order"
              onClick={() => fireMetaEvent(pixel)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ scale: { duration: 2, repeat: Infinity, ease: "easeInOut" } }}
              className="shrink-0 rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-red-600/30 transition-colors hover:bg-red-700"
            >
              {ctaLabel}
            </motion.a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
