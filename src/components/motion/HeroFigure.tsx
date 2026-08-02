"use client";

import { motion } from "framer-motion";

/** Hero image for a publication — a clean, straight framed portrait (works for
 *  an author photo or a book cover): soft glow behind, a light ring, and an
 *  optional floating discount badge. No fake-book tilt. */
export default function HeroFigure({
  cover,
  title,
  discountLabel,
}: {
  cover?: string;
  title: string;
  discountLabel?: string;
}) {
  return (
    <div className="relative mx-auto w-56 sm:w-64 lg:w-full lg:max-w-[320px]">
      {/* Soft glow behind the frame */}
      <div
        aria-hidden
        className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-white/30 via-white/10 to-brand-green/25 blur-2xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 22, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        whileHover={{ y: -4 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] bg-white/10 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.55)] ring-1 ring-white/30"
      >
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt={title} className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center px-4 text-center text-xl font-extrabold text-white/90">
            {title}
          </span>
        )}
        {/* Gentle bottom vignette for depth */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/25 to-transparent"
        />
      </motion.div>

      {/* Floating discount badge */}
      {discountLabel && (
        <motion.div
          initial={{ opacity: 0, scale: 0.7, rotate: -8 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 6 }}
          viewport={{ once: true }}
          transition={{ delay: 0.35, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="absolute -right-3 -top-3 flex h-16 w-16 flex-col items-center justify-center rounded-full bg-red-600 text-white shadow-lg ring-4 ring-white/90"
        >
          <span className="text-base font-extrabold leading-none">
            {discountLabel.replace(/\s*off\s*/i, "").trim()}
          </span>
          <span className="text-[9px] font-bold uppercase tracking-wide">Off</span>
        </motion.div>
      )}
    </div>
  );
}
