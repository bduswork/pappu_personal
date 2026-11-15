"use client";

import type { AnchorHTMLAttributes } from "react";
import { fireMetaEvent, type MetaPixelEvent } from "@/lib/metaPixel";

/** A plain <a> that fires a Meta Pixel event on click (usable from server
 *  components, since `pixel` is plain data). */
export default function TrackedLink({
  pixel,
  onClick,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { pixel?: MetaPixelEvent }) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        fireMetaEvent(pixel);
        onClick?.(e);
      }}
    />
  );
}
