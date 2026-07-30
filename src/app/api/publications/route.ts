import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withPublicationsDefaults } from "@/lib/publications";

export const dynamic = "force-dynamic";

const KEY = "publications";

/** GET /api/publications — all publications (seed/defaults if never saved). */
export async function GET() {
  const row = await prisma.setting.findUnique({ where: { key: KEY } });
  return NextResponse.json(withPublicationsDefaults(row?.value));
}

/** PUT /api/publications — save the full publications array. */
export async function PUT(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const value = withPublicationsDefaults(body);
  const row = await prisma.setting.upsert({
    where: { key: KEY },
    create: { key: KEY, value },
    update: { value },
  });
  return NextResponse.json(withPublicationsDefaults(row.value));
}
