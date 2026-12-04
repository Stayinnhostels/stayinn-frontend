import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

// Account / auth screen: useful to people, not to search results — keep it out of the index.
export const metadata: Metadata = pageMetadata({
  title: "Sign In with a Code | Stay Inn Hostels",
  description: "Sign in to Stay Inn Hostels with a one-time code.",
  path: "/otp",
  noindex: true,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
