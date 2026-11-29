import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withBookOrdersDefaults, type BookOrder } from "@/lib/bookOrders";
import { getPublicationBySlug } from "@/lib/getPublications";
import { currentPrice } from "@/lib/publications";
import { normalizeBdMobile, BD_MOBILE_ERROR } from "@/lib/bdMobile";
import { sendCapiEvent, capiContextFromRequest } from "@/lib/metaCapi";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const KEY = "bookOrders";
const MAX_QTY = 20;
const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** POST /api/order — public book-order submission from a landing page. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = s(body.name).slice(0, 200);
  const rawMobile = s(body.mobile).slice(0, 40);
  const address = s(body.address).slice(0, 1000);
  const qn = Number(body.quantity);
  const quantity = Number.isFinite(qn) && qn > 0 ? Math.min(MAX_QTY, Math.floor(qn)) : 1;
  const publicationSlug = s(body.publicationSlug).slice(0, 200);
  const publicationTitle = s(body.publicationTitle).slice(0, 300);

  if (!name || !rawMobile || !address) {
    return NextResponse.json(
      { error: "নাম, মোবাইল নম্বর এবং ঠিকানা প্রয়োজন।" },
      { status: 400 }
    );
  }
  // Same rule as the form: 11 digits starting 01 (Bangla digits / +880 accepted).
  const mobile = normalizeBdMobile(rawMobile);
  if (!mobile) {
    return NextResponse.json({ error: BD_MOBILE_ERROR }, { status: 400 });
  }

  // Prices are looked up server-side, never trusted from the client.
  const now = Date.now();
  const pub = publicationSlug ? await getPublicationBySlug(publicationSlug) : null;
  const unitPrice = pub ? currentPrice(pub, now) : 0;
  const deliveryCharge = pub ? pub.deliveryCharge : 0;

  const row = await prisma.setting.findUnique({ where: { key: KEY } });
  const current = withBookOrdersDefaults(row?.value).orders;
  const order: BookOrder = {
    id: `ord-${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    mobile,
    address,
    quantity,
    publicationSlug,
    publicationTitle: publicationTitle || pub?.title || "",
    status: "NEW",
    createdAt: new Date(now).toISOString(),
  };
  if (pub && unitPrice > 0) {
    order.unitPrice = unitPrice;
    order.deliveryCharge = deliveryCharge;
    order.total = unitPrice * quantity + deliveryCharge;
  }
  const value = { orders: [...current, order] };
  await prisma.setting.upsert({
    where: { key: KEY },
    create: { key: KEY, value },
    update: { value },
  });

  // Meta Conversions API — server-side Purchase (deduped with the browser pixel
  // via the shared eventId). Value = books only (price × quantity), no delivery.
  const eventId = s(body.eventId).slice(0, 100) || undefined;
  await sendCapiEvent({
    eventName: "Purchase",
    eventId,
    eventSourceUrl: req.headers.get("referer") || undefined,
    user: { phone: `88${mobile}`, firstName: name, ...capiContextFromRequest(req) },
    customData: {
      currency: "BDT",
      value: unitPrice > 0 ? unitPrice * quantity : undefined,
      content_name: order.publicationTitle,
      content_ids: [publicationSlug],
      content_type: "product",
      num_items: quantity,
    },
  });

  return NextResponse.json({ ok: true, total: order.total ?? null });
}
