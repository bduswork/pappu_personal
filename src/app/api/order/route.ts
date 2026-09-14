import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withBookOrdersDefaults } from "@/lib/bookOrders";
import { getPublicationBySlug } from "@/lib/getPublications";
import { sendCapiEvent, capiContextFromRequest } from "@/lib/metaCapi";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const KEY = "bookOrders";
const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** POST /api/order — public book-order submission from a landing page. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = s(body.name).slice(0, 200);
  const mobile = s(body.mobile).slice(0, 40);
  const address = s(body.address).slice(0, 1000);
  const qn = Number(body.quantity);
  const quantity = Number.isFinite(qn) && qn > 0 ? Math.floor(qn) : 1;
  const publicationSlug = s(body.publicationSlug).slice(0, 200);
  const publicationTitle = s(body.publicationTitle).slice(0, 300);

  if (!name || !mobile || !address) {
    return NextResponse.json(
      { error: "নাম, মোবাইল নম্বর এবং ঠিকানা প্রয়োজন।" },
      { status: 400 }
    );
  }

  const row = await prisma.setting.findUnique({ where: { key: KEY } });
  const current = withBookOrdersDefaults(row?.value).orders;
  const order = {
    id: `ord-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    mobile,
    address,
    quantity,
    publicationSlug,
    publicationTitle,
    status: "NEW" as const,
    createdAt: new Date().toISOString(),
  };
  const value = { orders: [...current, order] };
  await prisma.setting.upsert({
    where: { key: KEY },
    create: { key: KEY, value },
    update: { value },
  });

  // Meta Conversions API — server-side Purchase (deduped with the browser pixel
  // via the shared eventId). Price is looked up server-side, not trusted from
  // the client.
  const eventId = s(body.eventId).slice(0, 100) || undefined;
  const pub = publicationSlug ? await getPublicationBySlug(publicationSlug) : null;
  const unitPrice = pub ? Number((pub.price || "").replace(/[^\d.]/g, "")) || undefined : undefined;
  await sendCapiEvent({
    eventName: "Purchase",
    eventId,
    eventSourceUrl: req.headers.get("referer") || undefined,
    user: { phone: mobile, firstName: name, ...capiContextFromRequest(req) },
    customData: {
      currency: "BDT",
      value: unitPrice ? unitPrice * quantity : undefined,
      content_name: publicationTitle,
      content_ids: [publicationSlug],
      content_type: "product",
      num_items: quantity,
    },
  });

  return NextResponse.json({ ok: true });
}
