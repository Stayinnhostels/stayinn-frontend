import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";
import { fetchPublicSiteSettings } from "@/lib/site-settings";
import { SITE_NAME, absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Stay Inn Hostels — Safe, Affordable Hostel in Lahore",
  description:
    "Safe, affordable hostel in Lahore for students and working professionals. Book a seat in a furnished shared room with fast WiFi, laundry and 24/7 security.",
  path: "/",
  keywords: ["hostel in Lahore", "student hostel Lahore", "hostel for working professionals", "shared room Lahore", "Stay Inn Hostels"],
});

export default async function Page() {
  const s = await fetchPublicSiteSettings();
  const sameAs = [s.instagram, s.facebook].filter((u) => /^https?:\/\//i.test(u ?? ""));
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Hostel",
      "@id": absoluteUrl("/#hostel"),
      name: s.hotelName || SITE_NAME,
      url: absoluteUrl("/"),
      description: s.description,
      image: absoluteUrl("/v2/hero.png"),
      telephone: s.phone || undefined,
      email: s.email || undefined,
      address: {
        "@type": "PostalAddress",
        addressLocality: s.address || "Lahore",
        addressRegion: s.city || "Punjab",
        addressCountry: /pakistan/i.test(s.country) ? "PK" : s.country || "PK",
      },
      ...(sameAs.length ? { sameAs } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": absoluteUrl("/#website"),
      name: s.hotelName || SITE_NAME,
      url: absoluteUrl("/"),
      publisher: { "@id": absoluteUrl("/#hostel") },
    },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <HomePage />
    </>
  );
}
