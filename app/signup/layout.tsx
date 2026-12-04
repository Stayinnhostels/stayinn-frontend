import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

// Account / auth screen: useful to people, not to search results — keep it out of the index.
export const metadata: Metadata = pageMetadata({
  title: "Create an Account | Stay Inn Hostels",
  description: "Create a Stay Inn Hostels account to manage your booking, rent and documents online.",
  path: "/signup",
  noindex: true,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
