import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BookingRulesContent } from "@/components/booking-rules-content";

export const metadata: Metadata = pageMetadata({
  title: "Hostel Booking Rules & House Policies | Stay Inn Hostels",
  description:
    "Read Stay Inn Hostels booking rules: how booking and payment work, check-in requirements, house rules, cancellation policy and moving-out notice for residents.",
  path: "/booking-rules",
});

export default function BookingRulesPage() {
  return (
    <div className="v2 min-h-screen bg-white">
      <SiteHeader />
      <main>
        <BookingRulesContent />
      </main>
      <SiteFooter />
    </div>
  );
}
