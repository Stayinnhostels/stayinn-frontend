import type { Metadata } from "next";
import { jsonLd, pageMetadata } from "@/lib/seo";
import { fetchPublicSiteSettings } from "@/lib/site-settings";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FaqPageContent } from "@/components/faq-page-content";

export const metadata: Metadata = pageMetadata({
  title: "Hostel FAQs — Rent, Check-in, Rules & More | Stay Inn Hostels",
  description:
    "Answers to common questions about Stay Inn Hostels in Lahore: monthly rent, security deposit, check-in documents, visitors, house rules and moving out.",
  path: "/faq",
});

export default async function FaqPage() {
  const s = await fetchPublicSiteSettings();
  const faqs = s.faqs.filter((f) => f.q.trim() && f.a.trim());
  const schema = faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q.trim(), acceptedAnswer: { "@type": "Answer", text: f.a.trim() } })),
      }
    : null;
  return (
    <div className="v2 min-h-screen bg-white">
      {schema ? <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} /> : null}
      <SiteHeader />
      <main>
        <FaqPageContent />
      </main>
      <SiteFooter />
    </div>
  );
}
