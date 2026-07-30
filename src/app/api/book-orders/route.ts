import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withBookOrdersDefaults, type OrderStatus } from "@/lib/bookOrders";

export const dynamic = "force-dynamic";

const KEY = "bookOrders";

async function save(orders: unknown) {
  const value = withBookOrdersDefaults({ orders });
  await prisma.setting.upsert({
    where: { key: KEY },
    create: { key: KEY, value },
    update: { value },
  });
  return value;
}

/** GET /api/book-orders — admin list (newest first). */
export async function GET() {
  const row = await prisma.setting.findUnique({ where: { key: KEY } });
  const orders = withBookOrdersDefaults(row?.value).orders.sort((a, b) =>
    (b.createdAt || "").localeCompare(a.createdAt || "")
  );
  return NextResponse.json({ orders });
}

/** PATCH /api/book-orders — update one order's status. Body: { id, status }. */
export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  const id = typeof body?.id === "string" ? body.id : "";
  const status = body?.status as OrderStatus;
  if (!id || !["NEW", "CONFIRMED", "DELIVERED"].includes(status)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const row = await prisma.setting.findUnique({ where: { key: KEY } });
  const orders = withBookOrdersDefaults(row?.value).orders.map((o) =>
    o.id === id ? { ...o, status } : o
  );
  await save(orders);
  return NextResponse.json({ ok: true });
}

/** DELETE /api/book-orders?id=... — remove one order. */
export async function DELETE(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
  const row = await prisma.setting.findUnique({ where: { key: KEY } });
  const orders = withBookOrdersDefaults(row?.value).orders.filter((o) => o.id !== id);
  await save(orders);
  return NextResponse.json({ ok: true });
}
