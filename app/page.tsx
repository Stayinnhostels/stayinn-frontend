"use client";

import { useEffect, useMemo, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useSiteSettings } from "@/components/site-settings-provider";
import { useCurrency } from "@/components/currency-provider";
import { HomeHero } from "@/components/v2/home/home-hero";
import {
  FacilitiesBento,
  HomeFaqSection,
  LifeSection,
  RoomsSection,
  TestimonialsSection,
  WhySection,
} from "@/components/v2/home/home-sections";
import { CtaBand, Marquee } from "@/components/v2/sections";
import { StatementSection } from "@/components/v2/home/statement-section";
import { fetchRooms, type MarketingRoom } from "@/lib/rooms-api";
import { fetchPublicFacilities, type PublicFacility } from "@/lib/facilities-api";
import { averageRating, fetchPublicReviews, type PublicReview } from "@/lib/reviews-api";

const GOOGLE_REVIEWS_WIDGET_ID = process.env.NEXT_PUBLIC_GOOGLE_REVIEWS_WIDGET_ID?.trim() ?? "";

export default function HomePage() {
  const s = useSiteSettings();
  const { currency, ready } = useCurrency();
  const [rooms, setRooms] = useState<MarketingRoom[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [facilities, setFacilities] = useState<PublicFacility[]>([]);
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(!GOOGLE_REVIEWS_WIDGET_ID);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    fetchRooms({ limit: 6, currency })
      .then((list) => !cancelled && setRooms(list.slice(0, 6)))
      .catch(() => !cancelled && setRooms([]))
      .finally(() => !cancelled && setRoomsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [currency, ready]);

  useEffect(() => {
    let cancelled = false;
    fetchPublicFacilities().then((f) => !cancelled && setFacilities(f));
    if (!GOOGLE_REVIEWS_WIDGET_ID) {
      fetchPublicReviews({ limit: 6 })
        .then((r) => !cancelled && setReviews(r))
        .catch(() => !cancelled && setReviews([]))
        .finally(() => !cancelled && setReviewsLoading(false));
    }
    return () => {
      cancelled = true;
    };
  }, []);

  const rating = useMemo(() => (reviews.length ? averageRating(reviews) : null), [reviews]);
  const marquee = useMemo(() => {
    const words = [s.heroTrustTitle, s.heroTrustSubtitle, ...facilities.map((f) => f.title)].map((w) => w?.trim()).filter(Boolean) as string[];
    const unique = [...new Set(words)];
    return unique.length >= 4 ? unique.slice(0, 10) : ["Verified Safe", "24/7 CCTV & Security", "High-speed WiFi", "No Lock-ins", "Rooftop Terrace", "Daily Housekeeping"];
  }, [s.heroTrustTitle, s.heroTrustSubtitle, facilities]);

  return (
    <div className="v2 min-h-screen bg-white">
      <SiteHeader />
      <main>
        <HomeHero rating={rating} />
        <Marquee items={marquee} />
        <StatementSection facilitiesCount={facilities.length} />
        <RoomsSection rooms={rooms} loading={roomsLoading} />
        <FacilitiesBento facilities={facilities} />
        <WhySection />
        <LifeSection />
        <TestimonialsSection reviews={reviews} loading={reviewsLoading} googleWidgetId={GOOGLE_REVIEWS_WIDGET_ID} />
        <HomeFaqSection />
        {s.homeCtaShow ? (
          <CtaBand
            chip="No lock-ins  ·  Flexible monthly stays  ·  Pay at check-in"
            before="Come see it"
            accent="for yourself."
            primary={{ label: s.homeCtaPrimaryLabel || "Book your seat", href: s.homeCtaPrimaryHref || "/booking" }}
            secondary={s.homeCtaShowSecondary ? { label: s.homeCtaSecondaryLabel || "Schedule a visit", href: s.homeCtaSecondaryHref || "/contact" } : null}
          />
        ) : null}
      </main>
      <SiteFooter />
    </div>
  );
}
