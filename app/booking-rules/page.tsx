import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BookingRulesContent } from "@/components/booking-rules-content";

export const metadata: Metadata = {
  title: "Booking Rules — Stay Inn Hostels",
  description: "Booking, check-in, house rules, cancellation and move-out policies at Stay Inn Hostels.",
};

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
