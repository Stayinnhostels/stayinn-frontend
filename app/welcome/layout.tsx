import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

// Account / auth screen: useful to people, not to search results — keep it out of the index.
export const metadata: Metadata = pageMetadata({
  title: "Welcome | Stay Inn Hostels",
  description: "Welcome to Stay Inn Hostels.",
  path: "/welcome",
  noindex: true,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
