"use client";

import { useEffect } from "react";
import { metaTrack } from "@/lib/metaPixel";

/** Fires a Meta Pixel standard event once, on mount (e.g. ViewContent on a
 *  product/landing page). Renders nothing. */
export default function MetaEventOnMount({
  event,
  params,
}: {
  event: string;
  params?: Record<string, unknown>;
}) {
  useEffect(() => {
    metaTrack(event, params);
    // Fire once per page view; params are captured at mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
