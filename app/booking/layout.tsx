import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Book a Hostel Seat in Lahore | Stay Inn Hostels",
  description:
    "Request your hostel seat in Lahore in under a minute. Choose your room, move-in date and length of stay — pay nothing online; we confirm by WhatsApp or phone.",
  path: "/booking",
});

export default function BookingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
