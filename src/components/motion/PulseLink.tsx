"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { fireMetaEvent, type MetaPixelEvent } from "@/lib/metaPixel";

/** Red order CTA with a gentle attention pulse + hover/tap feedback.
 *  Optional `pixel` fires a Meta Pixel event on click. */
export default function PulseLink({
  href,
  children,
  className = "",
  pixel,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  pixel?: MetaPixelEvent;
}) {
  return (
    <motion.a
      href={href}
      onClick={() => fireMetaEvent(pixel)}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      animate={{ scale: [1, 1.035, 1] }}
      transition={{ scale: { duration: 2, repeat: Infinity, ease: "easeInOut" } }}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-8 py-4 text-base font-bold uppercase tracking-wide text-white shadow-lg shadow-red-600/30 transition-colors hover:bg-red-700 ${className}`}
    >
      {children}
    </motion.a>
  );
}
