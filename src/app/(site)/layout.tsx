import SiteChrome from "@/components/SiteChrome";

export const dynamic = "force-dynamic";

/** Public site layout — wraps every (site) page in the sidebar shell. */
export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <SiteChrome>{children}</SiteChrome>;
}
