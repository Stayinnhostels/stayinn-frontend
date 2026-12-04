import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FacilitiesContent } from "@/components/v2/pages/facilities-content";

export const metadata: Metadata = pageMetadata({
  title: "Hostel Facilities in Lahore — WiFi, Laundry & Security",
  description:
    "Every seat at Stay Inn Hostels includes high-speed WiFi, a shared kitchen, laundry, personal lockers, study zones, a rooftop lounge and 24/7 CCTV security.",
  path: "/facilities",
});

export default function FacilitiesPage() {
  return (
    <div className="v2 min-h-screen bg-white">
      <SiteHeader />
      <main>
        <FacilitiesContent />
      </main>
      <SiteFooter />
    </div>
  );
}
