/**
 * Book orders placed from a publication landing page. Stored in the `settings`
 * table under key "bookOrders" as JSON (an array). (Client-safe: no Prisma.)
 */

export type OrderStatus = "NEW" | "CONFIRMED" | "DELIVERED";

export type BookOrder = {
  id: string;
  name: string;
  mobile: string;
  address: string;
  quantity: number;
  publicationSlug: string;
  publicationTitle: string;
  status: OrderStatus;
  createdAt: string; // ISO
};

export type BookOrdersData = { orders: BookOrder[] };

const str = (v: unknown, f = "") => (typeof v === "string" ? v : f);

export function withBookOrdersDefaults(value: unknown): BookOrdersData {
  const v = (value ?? {}) as Partial<BookOrdersData>;
  const orders = Array.isArray(v.orders)
    ? v.orders.map((o, i): BookOrder => {
        const s = str((o as BookOrder)?.status) as OrderStatus;
        const q = Number((o as BookOrder)?.quantity);
        return {
          id: str((o as BookOrder)?.id) || `ord-${i}`,
          name: str((o as BookOrder)?.name),
          mobile: str((o as BookOrder)?.mobile),
          address: str((o as BookOrder)?.address),
          quantity: Number.isFinite(q) && q > 0 ? Math.floor(q) : 1,
          publicationSlug: str((o as BookOrder)?.publicationSlug),
          publicationTitle: str((o as BookOrder)?.publicationTitle),
          status: ["NEW", "CONFIRMED", "DELIVERED"].includes(s) ? s : "NEW",
          createdAt: str((o as BookOrder)?.createdAt),
        };
      })
    : [];
  return { orders };
}
