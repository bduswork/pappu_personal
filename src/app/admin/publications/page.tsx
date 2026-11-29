"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminIcon from "@/components/admin/AdminIcon";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import StatusToggle from "@/components/admin/StatusToggle";
import { Card, PageHeader, btnPrimary } from "@/components/admin/ui";
import {
  statusOf,
  withStatusDefaults,
  type PageStatus,
  type PageStatusMap,
} from "@/lib/pageStatus";
import {
  withPublicationsDefaults,
  DEFAULT_PUBLICATIONS,
  taka,
  type Publication,
} from "@/lib/publications";

let seq = 0;

export default function PublicationsAdmin() {
  const [pubs, setPubs] = useState<Publication[]>([]);
  const [statusMap, setStatusMap] = useState<PageStatusMap>({});
  const [loading, setLoading] = useState(true);
  const [pendingDelete, setPendingDelete] = useState<Publication | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/publications").then((r) => r.json()),
      fetch("/api/page-status").then((r) => r.json()),
    ])
      .then(([p, s]) => {
        setPubs(withPublicationsDefaults(p).publications);
        setStatusMap(withStatusDefaults(s));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function persist(next: Publication[]) {
    setPubs(next);
    await fetch("/api/publications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publications: next }),
    }).catch(() => {});
  }

  async function setStatus(href: string, value: PageStatus) {
    const next = { ...statusMap, [href]: value };
    setStatusMap(next);
    await fetch("/api/page-status", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    }).catch(() => {});
  }

  async function add() {
    const taken = new Set(pubs.map((p) => p.slug));
    let slug = "new-book";
    for (let i = 2; taken.has(slug); i++) slug = `new-book-${i}`;
    const base = DEFAULT_PUBLICATIONS[0];
    const pub: Publication = {
      ...base,
      id: `pub-${Date.now().toString(36)}-${seq++}`,
      slug,
      title: "New Book",
      author: "",
      cover: "",
      shortDescription: "",
      buyLink: "",
    };
    await persist([...pubs, pub]);
  }

  async function remove(pub: Publication) {
    await persist(pubs.filter((p) => p.id !== pub.id));
  }

  return (
    <div>
      <PageHeader
        title="Publications"
        description="Books listed on /publications — each with its own sales landing page. Orders arrive in Book Orders."
        action={
          <button type="button" onClick={add} className={btnPrimary}>
            <AdminIcon name="plus" className="h-4 w-4" />
            Add publication
          </button>
        }
      />

      {loading ? (
        <p className="text-sm text-ink-faint">Loading…</p>
      ) : pubs.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="font-semibold text-ink">No publications yet</p>
          <p className="mt-1 text-sm text-ink-faint">Add your first book to get started.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {pubs.map((p) => (
            <Card key={p.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="flex h-16 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-gradient-to-br from-brand-blue to-brand-blue-dark text-white">
                {p.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.cover} alt="" className="h-full w-full object-cover" />
                ) : (
                  <AdminIcon name="books" className="h-5 w-5 text-white/80" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-ink">{p.title || "Untitled"}</p>
                <p className="text-xs text-ink-faint">
                  /{p.slug}
                  {p.author ? ` · ${p.author}` : ""}
                  {p.price ? ` · ${taka(p.price)}` : ""}
                </p>
              </div>
              <StatusToggle
                value={statusOf(statusMap, `/${p.slug}`)}
                onChange={(v) => setStatus(`/${p.slug}`, v)}
              />
              <Link
                href={`/admin/publications/${p.slug}`}
                className="rounded-md px-2.5 py-1 text-xs font-semibold text-brand-blue hover:bg-brand-blue-tint"
              >
                Edit
              </Link>
              <button
                type="button"
                onClick={() => setPendingDelete(p)}
                className="rounded-md p-1.5 text-ink-faint hover:bg-red-50 hover:text-red-500"
                aria-label="Delete publication"
              >
                <AdminIcon name="trash" className="h-[18px] w-[18px]" />
              </button>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete publication"
        message={pendingDelete ? `Delete "${pendingDelete.title}" and its landing page?` : ""}
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) remove(pendingDelete);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
