import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FacilitiesContent } from "@/components/v2/pages/facilities-content";

export const metadata: Metadata = {
  title: "Facilities — Stay Inn Hostels",
  description: "Explore Stay Inn facilities: high-speed WiFi, shared kitchen, lockers, laundry, common lounges and more.",
};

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
