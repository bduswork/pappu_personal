import crypto from "crypto";
import { getSettings } from "./getSettings";

/**
 * Meta Conversions API (server-side events). Complements the browser pixel:
 * the same conversion is sent from both the browser (fbq) and the server, tied
 * together by a shared event_id so Meta deduplicates them.
 *
 * Config:
 *   - Pixel ID  : Admin → Settings → Marketing (or NEXT_PUBLIC_META_PIXEL_ID)
 *   - CAPI token: META_CAPI_TOKEN (.env, server secret — never sent to browser)
 *   - Test code : META_CAPI_TEST_CODE (optional, for Events Manager → Test Events)
 *
 * Everything here is best-effort: a missing token/id or a network error is
 * logged and swallowed — it must never break a form submission.
 */

const GRAPH_VERSION = "v21.0";

const sha256 = (v: string) => crypto.createHash("sha256").update(v).digest("hex");

/** Meta requires PII normalized then SHA-256 hashed. */
const hashEmail = (v?: string) => {
  const n = (v || "").trim().toLowerCase();
  return n ? sha256(n) : undefined;
};
const hashPhone = (v?: string) => {
  const digits = (v || "").replace(/\D/g, "");
  return digits ? sha256(digits) : undefined;
};
const hashText = (v?: string) => {
  const n = (v || "").trim().toLowerCase();
  return n ? sha256(n) : undefined;
};

export type CapiUser = {
  email?: string;
  phone?: string;
  firstName?: string;
  clientIp?: string;
  userAgent?: string;
  fbp?: string; // _fbp cookie (browser pixel)
  fbc?: string; // _fbc cookie (click id)
};

export type CapiEvent = {
  eventName: string; // "Purchase" | "Lead" | …
  eventId?: string; // shared with the browser pixel for dedup
  eventSourceUrl?: string;
  user: CapiUser;
  customData?: Record<string, unknown>;
};

async function resolvePixelId(): Promise<string> {
  let id = (process.env.NEXT_PUBLIC_META_PIXEL_ID || "").trim();
  try {
    const { analytics } = await getSettings();
    if (analytics.metaPixelId) id = analytics.metaPixelId.trim();
  } catch {
    /* keep env value */
  }
  return id;
}

/** Pull IP / user-agent / fb cookies from the incoming request for match quality. */
export function capiContextFromRequest(
  req: Request
): Pick<CapiUser, "clientIp" | "userAgent" | "fbp" | "fbc"> {
  const h = req.headers;
  const xff = h.get("x-forwarded-for") || "";
  const clientIp = (xff.split(",")[0].trim() || h.get("x-real-ip") || "").trim();
  const cookie = h.get("cookie") || "";
  const readCookie = (k: string) => {
    const m = cookie.match(new RegExp(`(?:^|;\\s*)${k}=([^;]+)`));
    return m ? decodeURIComponent(m[1]) : undefined;
  };
  return {
    clientIp: clientIp || undefined,
    userAgent: h.get("user-agent") || undefined,
    fbp: readCookie("_fbp"),
    fbc: readCookie("_fbc"),
  };
}

/** Send one event to the Conversions API. No-op (logged) if unconfigured; never throws. */
export async function sendCapiEvent(ev: CapiEvent): Promise<void> {
  const token = (process.env.META_CAPI_TOKEN || "").trim();
  if (!token) return;
  const pixelId = await resolvePixelId();
  if (!pixelId) return;

  const user_data: Record<string, unknown> = {};
  const em = hashEmail(ev.user.email);
  if (em) user_data.em = [em];
  const ph = hashPhone(ev.user.phone);
  if (ph) user_data.ph = [ph];
  const fn = hashText(ev.user.firstName);
  if (fn) user_data.fn = [fn];
  if (ev.user.clientIp) user_data.client_ip_address = ev.user.clientIp;
  if (ev.user.userAgent) user_data.client_user_agent = ev.user.userAgent;
  if (ev.user.fbp) user_data.fbp = ev.user.fbp;
  if (ev.user.fbc) user_data.fbc = ev.user.fbc;

  const payload: Record<string, unknown> = {
    data: [
      {
        event_name: ev.eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: ev.eventId,
        event_source_url: ev.eventSourceUrl,
        action_source: "website",
        user_data,
        custom_data: ev.customData,
      },
    ],
  };
  const testCode = (process.env.META_CAPI_TEST_CODE || "").trim();
  if (testCode) payload.test_event_code = testCode;

  const url = `https://graph.facebook.com/${GRAPH_VERSION}/${pixelId}/events?access_token=${encodeURIComponent(token)}`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const t = await res.text().catch(() => "");
      console.error("[meta-capi] send failed", res.status, t.slice(0, 500));
    }
  } catch (e) {
    console.error("[meta-capi] send error", e);
  }
}
