import { prisma } from "./prisma";
import { withPublicationsDefaults, type Publication } from "./publications";

const KEY = "publications";

export async function getPublications(): Promise<Publication[]> {
  const row = await prisma.setting.findUnique({ where: { key: KEY } });
  return withPublicationsDefaults(row?.value).publications;
}

export async function getPublicationBySlug(slug: string): Promise<Publication | null> {
  const list = await getPublications();
  return list.find((p) => p.slug === slug) ?? null;
}
