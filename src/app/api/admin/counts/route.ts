import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withSubscribersDefaults } from "@/lib/subscribers";
import { withBookOrdersDefaults } from "@/lib/bookOrders";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/counts — counts for the admin sidebar badges: new enrollments,
 * new messages, new book orders, and total subscribers.
 * (Admin-only; the proxy requires a session.)
 */
export async function GET() {
  const [enrollments, messages, subsRow, ordersRow] = await Promise.all([
    prisma.enrollment.count({ where: { status: "NEW" } }),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
    prisma.setting.findUnique({ where: { key: "subscribers" } }),
    prisma.setting.findUnique({ where: { key: "bookOrders" } }),
  ]);
  const subscribers = withSubscribersDefaults(subsRow?.value).subscribers.length;
  const bookOrders = withBookOrdersDefaults(ordersRow?.value).orders.filter(
    (o) => o.status === "NEW"
  ).length;
  return NextResponse.json({ enrollments, messages, subscribers, bookOrders });
}
