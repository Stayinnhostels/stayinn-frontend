import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact Stay Inn Hostels Lahore — Call, WhatsApp or Visit",
  description:
    "Contact Stay Inn Hostels in Lahore by WhatsApp, phone or email, or book a visit. Ask about rooms, monthly rent and move-in dates — we reply within hours.",
  path: "/contact",
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
