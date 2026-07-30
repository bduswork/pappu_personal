import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withBookOrdersDefaults } from "@/lib/bookOrders";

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

  return NextResponse.json({ ok: true });
}
