import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Hostel Rooms in Lahore — Shared & Private Seats | Stay Inn",
  description:
    "Compare hostel rooms in Lahore by price, type and amenities. Book one seat or a whole room — monthly rent per seat, WiFi, utilities and housekeeping included.",
  path: "/rooms",
});

export default function RoomsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
