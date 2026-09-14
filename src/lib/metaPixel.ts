/**
 * Client-side Meta (Facebook) Pixel helpers.
 *
 * The base pixel is injected once by <MetaPixel> (see components/MetaPixel).
 * Call metaTrack()/metaTrackCustom() from client components to fire conversion
 * events (Purchase, Lead, ViewContent, …). All calls are safe no-ops when the
 * pixel isn't loaded (no ID set, ad-blocker, SSR).
 */

type Fbq = (...args: unknown[]) => void;

function getFbq(): Fbq | null {
  if (typeof window === "undefined") return null;
  const fbq = (window as unknown as { fbq?: Fbq }).fbq;
  return typeof fbq === "function" ? fbq : null;
}

/** Fire a Meta *standard* event (Purchase, Lead, ViewContent, …). Pass an
 *  eventId to deduplicate with the same event sent server-side via the CAPI. */
export function metaTrack(
  event: string,
  params?: Record<string, unknown>,
  eventId?: string
) {
  const fbq = getFbq();
  if (fbq) fbq("track", event, params, eventId ? { eventID: eventId } : undefined);
}

/** A random event id, shared between the browser pixel and the server CAPI call
 *  so Meta counts the conversion once. */
export function newEventId(): string {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  } catch {
    /* fall through */
  }
  return `e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Fire a Meta *custom* event (non-standard name). */
export function metaTrackCustom(event: string, params?: Record<string, unknown>) {
  const fbq = getFbq();
  if (fbq) fbq("trackCustom", event, params);
}
