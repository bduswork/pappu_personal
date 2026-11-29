"use client";

import { useEffect, useState } from "react";
import AdminIcon from "@/components/admin/AdminIcon";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { Card, PageHeader, StatusPill, btnGhost } from "@/components/admin/ui";
import type { BookOrder, OrderStatus } from "@/lib/bookOrders";
import { taka } from "@/lib/publications";

const PILL: Record<OrderStatus, "draft" | "blue" | "active"> = {
  NEW: "draft",
  CONFIRMED: "blue",
  DELIVERED: "active",
};
const NEXT: Record<OrderStatus, OrderStatus> = {
  NEW: "CONFIRMED",
  CONFIRMED: "DELIVERED",
  DELIVERED: "NEW",
};

function when(iso: string) {
  if (!iso) return "";
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function BookOrdersPage() {
  const [items, setItems] = useState<BookOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingDelete, setPendingDelete] = useState<BookOrder | null>(null);

  useEffect(() => {
    fetch("/api/book-orders")
      .then((r) => r.json())
      .then((d) => setItems(Array.isArray(d.orders) ? d.orders : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cycle = (o: BookOrder) => {
    const status = NEXT[o.status];
    setItems((xs) => xs.map((x) => (x.id === o.id ? { ...x, status } : x)));
    fetch("/api/book-orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: o.id, status }),
    }).catch(() => {});
  };
  const remove = (id: string) => {
    setItems((xs) => xs.filter((x) => x.id !== id));
    fetch(`/api/book-orders?id=${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => {});
  };

  function exportCsv() {
    const rows = [
      ["name", "mobile", "address", "quantity", "book", "unit price", "delivery", "COD total", "status", "date"],
      ...items.map((o) => [
        o.name,
        o.mobile,
        o.address,
        String(o.quantity),
        o.publicationTitle,
        o.unitPrice !== undefined ? String(o.unitPrice) : "",
        o.deliveryCharge !== undefined ? String(o.deliveryCharge) : "",
        o.total !== undefined ? String(o.total) : "",
        o.status,
        o.createdAt,
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${(c || "").replace(/"/g, '""')}"`).join(",")).join("\n");
    // Prepend a UTF-8 BOM so Excel reads Bengali/Unicode correctly.
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "book-orders.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const news = items.filter((x) => x.status === "NEW").length;
  const totalBooks = items.reduce((n, o) => n + (o.quantity || 0), 0);

  return (
    <div>
      <PageHeader
        title="Book Orders"
        description="Cash-on-delivery orders from the book landing pages. Advance status NEW → CONFIRMED → DELIVERED."
        action={
          <div className="flex items-center gap-3">
            {news > 0 && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-700">
                {news} new
              </span>
            )}
            {items.length > 0 && (
              <button type="button" onClick={exportCsv} className={btnGhost}>
                <AdminIcon name="external" className="h-4 w-4" />
                Export CSV
              </button>
            )}
          </div>
        }
      />

      {loading ? (
        <p className="text-sm text-ink-faint">Loading…</p>
      ) : items.length === 0 ? (
        <Card className="p-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-ink-faint">
            <AdminIcon name="books" className="h-6 w-6" />
          </span>
          <p className="mt-3 font-semibold text-ink">No orders yet</p>
          <p className="mt-1 text-sm text-ink-faint">Book orders will show up here.</p>
        </Card>
      ) : (
        <>
          <p className="mb-3 text-sm text-ink-faint">
            {items.length} {items.length === 1 ? "order" : "orders"} · {totalBooks} book{totalBooks === 1 ? "" : "s"} total
          </p>
          <div className="space-y-3">
            {items.map((o) => (
              <Card key={o.id} className={`p-5 ${o.status === "NEW" ? "border-l-4 border-l-red-500" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-ink">{o.name}</p>
                      <button type="button" onClick={() => cycle(o)} title="Click to advance status">
                        <StatusPill variant={PILL[o.status]}>{o.status}</StatusPill>
                      </button>
                      <span className="rounded-full bg-brand-blue-tint px-2.5 py-0.5 text-[11px] font-semibold text-brand-blue-dark">
                        {o.publicationTitle || "Book"} × {o.quantity}
                      </span>
                      {o.total !== undefined && (
                        <span
                          className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-700"
                          title={`${taka(o.unitPrice ?? 0)} × ${o.quantity} + delivery ${taka(o.deliveryCharge ?? 0)}`}
                        >
                          COD {taka(o.total)}
                        </span>
                      )}
                    </div>
                    <a href={`tel:${o.mobile}`} className="text-sm font-medium text-brand-green hover:underline">
                      {o.mobile}
                    </a>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-ink-soft">{o.address}</p>
                  </div>
                  <span className="shrink-0 text-xs text-ink-faint">{when(o.createdAt)}</span>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-line pt-3">
                  <button
                    type="button"
                    onClick={() => cycle(o)}
                    className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft hover:border-brand-blue hover:text-brand-blue"
                  >
                    Mark {NEXT[o.status].toLowerCase()}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(o)}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-ink-faint hover:bg-red-50 hover:text-red-500"
                  >
                    <AdminIcon name="trash" className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete order"
        message={pendingDelete ? `Delete the order from ${pendingDelete.name}?` : ""}
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) remove(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
