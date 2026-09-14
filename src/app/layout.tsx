import type { Metadata } from "next";
import "./globals.css";
import { getSettings } from "@/lib/getSettings";
import MetaPixel from "@/components/MetaPixel";

/** Metadata is dynamic so the favicon follows the uploaded brand mark. Prefer
 *  the square favicon tile (legible on light tabs); fall back to the signature. */
export async function generateMetadata(): Promise<Metadata> {
  // The database may be unreachable at build time (e.g. `docker build` before
  // Postgres is up) — fall back to no custom icon rather than failing the build.
  let icon: string | undefined;
  try {
    const { brand } = await getSettings();
    icon = brand.favicon || brand.signature || undefined;
  } catch {
    icon = undefined;
  }
  return {
    title:
      "ABM Whaiduzzaman — builds technology · trains entrepreneurs · creates brands",
    description:
      "The official site of ABM Whaiduzzaman: technologist, entrepreneur educator (One-Focus), and brand builder.",
    icons: icon ? { icon } : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Meta Pixel ID: admin Settings first, then the env var as a fallback. Empty
  // → the pixel renders nothing. DB may be down at build time, so guard it.
  let pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
  try {
    const { analytics } = await getSettings();
    if (analytics.metaPixelId) pixelId = analytics.metaPixelId;
  } catch {
    /* keep env fallback */
  }

  return (
    <html lang="en">
      <body className="min-h-screen bg-white antialiased" suppressHydrationWarning>
        <MetaPixel pixelId={pixelId.trim()} />
        {children}
      </body>
    </html>
  );
}
