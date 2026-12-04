import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

// Account / auth screen: useful to people, not to search results — keep it out of the index.
export const metadata: Metadata = pageMetadata({
  title: "Verify Your Email | Stay Inn Hostels",
  description: "Verify the email address on your Stay Inn Hostels account.",
  path: "/verify-email",
  noindex: true,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
