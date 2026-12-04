import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AboutPageContent } from "@/components/about-page-content";

export const metadata: Metadata = pageMetadata({
  title: "About Stay Inn Hostels — Shared Living in Lahore",
  description:
    "Stay Inn Hostels offers clean, safe and affordable shared living in Lahore for students and young professionals. Learn our story, our values and where we are.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="v2 min-h-screen bg-white">
      <SiteHeader />
      <main>
        <AboutPageContent />
      </main>
      <SiteFooter />
    </div>
  );
}
