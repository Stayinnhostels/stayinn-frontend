import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import type { ReactNode } from "react";
import { AccountShell } from "@/components/account/account-shell";

export const metadata: Metadata = pageMetadata({
  title: "My Account | Stay Inn Hostels",
  description:
    "View your bookings, rent and profile at Stay Inn Hostels.",
  path: "/account",
  noindex: true,
});

export default function AccountLayout({ children }: { children: ReactNode }) {
  return <AccountShell>{children}</AccountShell>;
}
