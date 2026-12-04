import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

// Account / auth screen: useful to people, not to search results — keep it out of the index.
export const metadata: Metadata = pageMetadata({
  title: "Set Your Password | Stay Inn Hostels",
  description: "Set a password for your Stay Inn Hostels account.",
  path: "/set-password",
  noindex: true,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
