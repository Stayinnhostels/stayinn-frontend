import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

// Account / auth screen: useful to people, not to search results — keep it out of the index.
export const metadata: Metadata = pageMetadata({
  title: "Sign In | Stay Inn Hostels",
  description: "Sign in to your Stay Inn Hostels resident account to see your booking, rent schedule and payments.",
  path: "/login",
  noindex: true,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
