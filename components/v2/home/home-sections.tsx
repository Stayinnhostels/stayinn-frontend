"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  BookOpen,
  Coffee,
  Dumbbell,
  ShieldCheck,
  Sparkles,
  Tv,
  Users,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { useCurrency } from "@/components/currency-provider";
import { GoogleReviewsEmbed } from "@/components/google-reviews-embed";
import { RoomCard, RoomCardSkeleton } from "@/components/v2/room-card";
import { FaqList, SectionHeader, StackedTitle } from "@/components/v2/sections";
import { Eyebrow, PillLink, Reveal, Stars } from "@/components/v2/ui";
import { HoverTilt, Parallax, ScrollTilt } from "@/components/v2/motion3d";
import type { MarketingRoom } from "@/lib/rooms-api";
import type { PublicFacility } from "@/lib/facilities-api";
import { resolveFacilityIcon } from "@/lib/resolve-facility-icon";
import { reviewGuestRole, type PublicReview } from "@/lib/reviews-api";
import { WHY_STAY_INN_REASONS } from "@/lib/why-stay-inn-data";
import { cn } from "@/lib/utils";

const SECTION = "mx-auto w-full max-w-[1440px] px-5 lg:px-16";

/* ─────────── Swipe carousel with dots (mobile) ─────────── */

function SwipeRow({ children, count, itemClass }: { children: ReactNode; count: number; itemClass?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  return (
    <div>
      <div
        ref={ref}
        onScroll={(e) => {
          const el = e.currentTarget;
          const first = el.firstElementChild as HTMLElement | null;
          const w = first ? first.offsetWidth + 14 : el.clientWidth;
          setActive(Math.min(count - 1, Math.round(el.scrollLeft / w)));
        }}
        className={cn("v2-no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-5 pb-2", itemClass)}
      >
        {children}
      </div>
      {count > 1 ? (
        <div className="mt-6 flex gap-1.5" aria-hidden>
          {Array.from({ length: count }).map((_, i) => (
            <span key={i} className={cn("h-2 rounded-full transition-all duration-300", i === active ? "w-7 bg-brand" : "w-2 bg-brand-100")} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ─────────── 02 Rooms ─────────── */

export function RoomsSection({ rooms, loading }: { rooms: MarketingRoom[]; loading: boolean }) {
  const { formatPrice } = useCurrency();
  const prices = rooms.map((r) => r.price).filter((p) => p > 0);
  const range = prices.length ? `${formatPrice(Math.min(...prices))} – ${formatPrice(Math.max(...prices))}` : null;
  const shown = rooms.slice(0, 3);

  return (
    <section id="rooms" className="bg-sky">
      <div className={cn(SECTION, "flex flex-col gap-8 py-[88px] lg:gap-14 lg:py-[140px]")}>
        <SectionHeader
          number="02"
          eyebrow="Seat booking"
          title={
            <h2 className="font-display text-[30px] leading-[1.15] font-semibold tracking-[-1px] text-ink-950 lg:text-[64px] lg:leading-[1.04] lg:tracking-[-1.5px]">
              Pick the seat that <br className="hidden lg:block" />
              fits <span className="text-brand lg:text-[92px] lg:leading-[0.98] lg:tracking-[-2px]">your vibe.</span>
            </h2>
          }
          action={
            <span className="hidden lg:block">
              <PillLink href="/rooms" variant="outline">
                View all rooms
              </PillLink>
            </span>
          }
        />

        {loading ? (
          <div className="grid gap-6 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <RoomCardSkeleton key={i} className={i > 0 ? "hidden md:flex" : ""} />
            ))}
          </div>
        ) : shown.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-ink-300 bg-white/60 px-6 py-16 text-center">
            <p className="font-display text-[24px] font-semibold">No seats available right now</p>
            <p className="mt-2 text-ink-500">Check back soon — rooms reappear when seats open up.</p>
            <div className="mt-6 flex justify-center">
              <PillLink href="/contact" variant="outline">
                Contact us
              </PillLink>
            </div>
          </div>
        ) : (
          <>
            <div className="hidden gap-6 md:grid md:grid-cols-3">
              {shown.map((r, i) => (
                <ScrollTilt key={r.id} delay={i * 0.12} from={12}>
                  <HoverTilt className="rounded-[28px]" max={4}>
                    <RoomCard room={r} />
                  </HoverTilt>
                </ScrollTilt>
              ))}
            </div>
            <div className="md:hidden">
              <SwipeRow count={shown.length}>
                {shown.map((r) => (
                  <RoomCard key={r.id} room={r} className="w-[300px] shrink-0 snap-start" height="md" />
                ))}
              </SwipeRow>
            </div>
          </>
        )}

        <div className="lg:hidden">
          <PillLink href="/rooms" variant="outline" block>
            View all rooms
          </PillLink>
        </div>
        {range ? <p className="text-[14px] leading-[1.55] text-ink-500">Prices per seat per month · {range} on site.</p> : null}
      </div>
    </section>
  );
}

/* ─────────── 03 Facilities bento ─────────── */

function PhotoTile({ img, chip, chipIcon, title, sub, className, big }: { img: string; chip?: string; chipIcon?: ReactNode; title: string; sub?: string; className?: string; big?: boolean }) {
  return (
    <div className={cn("group relative flex flex-col justify-between overflow-hidden rounded-[28px] p-5 lg:p-7", className)}>
      <div className="absolute inset-0 overflow-hidden">
        <Parallax speed={0.08} scale={1.14}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt="" aria-hidden className="absolute inset-0 size-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105" />
        </Parallax>
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[rgba(8,9,12,0.01)] to-[rgba(8,9,12,0.62)]" />
      {chip ? (
        <span className="v2-glass relative inline-flex w-fit items-center gap-2 rounded-full py-[9px] pr-4 pl-3.5 text-[13px] leading-[1.25] font-medium text-white">
          {chipIcon}
          {chip}
        </span>
      ) : (
        <span />
      )}
      <div className="relative flex flex-col gap-2">
        <p className={cn("font-display font-semibold text-white", big ? "text-[26px] leading-[1.16] tracking-[-0.6px] lg:text-[36px]" : "text-[24px] leading-[1.2] tracking-[-0.3px] lg:text-[28px]")}>
          {title}
        </p>
        {sub ? <p className="text-[15px] leading-[1.6] text-[#e5e9f0] lg:text-[16px]">{sub}</p> : null}
      </div>
    </div>
  );
}

function ColorTile({ tone, icon, title, sub, big, className }: { tone: string; icon: ReactNode; title: string; sub?: string; big?: string; className?: string }) {
  const onBlue = tone === "bg-brand";
  return (
    <div className={cn("flex flex-col justify-between rounded-[28px] p-5 transition-transform duration-500 hover:-translate-y-1 lg:p-7", tone, className)}>
      <span className={cn("[&>svg]:size-[26px] lg:[&>svg]:size-8", onBlue ? "text-white" : "text-brand")}>{icon}</span>
      <div className="flex flex-col gap-1.5">
        {big ? <span className="font-display text-[34px] leading-none font-semibold tracking-[-1px] text-ink-950 lg:text-[84px] lg:tracking-[-2px]">{big}</span> : null}
        <span
          className={cn(
            big ? "text-[13px] font-medium text-brand lg:text-[22px] lg:font-semibold lg:tracking-[-0.3px]" : "font-display text-[24px] leading-[1.2] font-semibold tracking-[-0.3px] lg:text-[28px]",
            onBlue ? "text-white" : big ? "" : "text-ink-950",
          )}
        >
          {title}
        </span>
        {sub ? <span className={cn("text-[14px] leading-[1.6] lg:text-[16px]", onBlue ? "text-ink-800" : "text-ink-500")}>{sub}</span> : null}
      </div>
    </div>
  );
}

export function FacilitiesBento({ facilities }: { facilities: PublicFacility[] }) {
  // Chips list the extras — not what the tiles above already show (WiFi/security on mobile; more on desktop).
  const inTiles = (t: string) => /wi-?fi|internet|security|cctv/i.test(t);
  const inDesktopTiles = (t: string) => /kitchen|gym|caf|lounge|common|study/i.test(t);
  const chips = facilities.filter((f) => !inTiles(f.title)).slice(0, 8);
  return (
    <section id="facilities" className="bg-cloud">
      <div className={cn(SECTION, "flex flex-col gap-4 py-[88px] lg:gap-14 lg:py-[140px]")}>
        <SectionHeader
          className="mb-4 lg:mb-0"
          number="03"
          eyebrow="Facilities"
          title={<StackedTitle line1="Everything you need," line2="already included." />}
          aside="Move in with a suitcase. WiFi, kitchen, laundry, gym, security and housekeeping come with every seat — no add-on fees."
        />
        <div className="flex flex-col gap-3.5 lg:flex-row lg:gap-5">
          <ScrollTilt className="lg:flex-[2]" from={9}>
            <PhotoTile big img="/v2/tile-rooftop.png" chip="Common areas" chipIcon={<Sparkles className="size-4" />} title="Rooftop terrace, chill zones & study rooms" sub="Golden-hour views over Lahore, every evening." className="h-[340px] lg:h-[460px]" />
          </ScrollTilt>
          <div className="grid grid-cols-2 gap-3.5 lg:contents">
            <ScrollTilt delay={0.1} from={9} className="lg:flex-1">
              <ColorTile tone="bg-sun lg:bg-mint" icon={<Wifi />} big="300" title="Mbps fibre WiFi" sub="Stream, study and take calls on every floor." className="h-[210px] lg:h-[460px] [&>div>span:last-child]:hidden lg:[&>div>span:last-child]:block" />
            </ScrollTilt>
            <Reveal delay={90} className="lg:hidden">
              <ColorTile tone="bg-brand" icon={<ShieldCheck />} big="24/7" title="Security & CCTV" className="h-[210px] [&>div>span:first-child]:text-white" />
            </Reveal>
            <ScrollTilt delay={0.2} from={9} className="hidden lg:block lg:flex-1">
              <PhotoTile img="/v2/tile-cafe.png" chip="Café & lounge" chipIcon={<Coffee className="size-4" />} title="Chai, company and a place to unwind." className="h-[460px]" />
            </ScrollTilt>
          </div>
        </div>
        <div className="hidden gap-5 lg:flex">
          <ScrollTilt className="flex-1" from={10}>
            <ColorTile tone="bg-brand" icon={<ShieldCheck />} title="24/7 Security" sub="CCTV, smart access and on-site staff." className="h-[300px]" />
          </ScrollTilt>
          <ScrollTilt delay={0.08} from={10} className="flex-1">
            <ColorTile tone="bg-white" icon={<UtensilsCrossed />} title="Shared kitchen" sub="Stovetop, microwave, fridge & basics." className="h-[300px] [&>span]:text-ink-950" />
          </ScrollTilt>
          <ScrollTilt delay={0.16} from={10} className="flex-1">
            <ColorTile tone="bg-peach" icon={<Dumbbell />} title="Mini gym" sub="Open daily · 6am – 11pm" className="h-[300px]" />
          </ScrollTilt>
          <ScrollTilt delay={0.24} from={10} className="flex-1">
            <PhotoTile img="/v2/tile-study.png" chip="Quiet study zone" chipIcon={<BookOpen className="size-4" />} title="Focus, guaranteed." className="h-[300px]" />
          </ScrollTilt>
        </div>
        <Reveal className="mt-2 flex flex-wrap items-center gap-2 lg:mt-0 lg:gap-2.5">
          {chips.map((f) => {
            const Icon = resolveFacilityIcon(f.icon);
            return (
              <span key={f.id} className={cn("inline-flex items-center gap-2 rounded-full border border-line bg-white py-[9px] pr-4 pl-3.5 text-[13px] leading-[1.25] font-medium text-ink-700", inDesktopTiles(f.title) && "lg:hidden")}>
                <Icon className="size-4" strokeWidth={1.8} />
                {f.title}
              </span>
            );
          })}
          <Link href="/facilities" className="group inline-flex items-center gap-3 pl-1 text-[13px] font-medium text-ink-950">
            See all facilities
            <span className="flex size-[34px] items-center justify-center rounded-full bg-ink-950 text-white">
              <ArrowRight className="size-[15px] transition-transform group-hover:-rotate-45" />
            </span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/* ─────────── 04 Why Stay Inn ─────────── */

export function WhySection() {
  return (
    <section className="bg-cloud">
      <div className={cn(SECTION, "flex flex-col gap-8 pb-[88px] lg:flex-row lg:gap-24 lg:pb-[140px]")}>
        <Reveal className="flex flex-col gap-8 lg:w-[520px] lg:shrink-0">
          <Eyebrow number="04">Why Stay Inn</Eyebrow>
          <h2 className="font-display text-[30px] leading-[1.15] font-semibold tracking-[-1px] text-ink-950 lg:text-[48px] lg:leading-[1.1]">
            Built for the way you <span className="text-brand lg:text-[68px] lg:leading-[1.02] lg:tracking-[-1.5px]">actually</span> live.
          </h2>
          <div className="relative hidden h-[420px] overflow-hidden rounded-[28px] lg:block">
            <Parallax speed={0.1} scale={1.16}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/v2/why-photo.png" alt="" aria-hidden className="absolute inset-0 size-full object-cover" />
            </Parallax>
          </div>
        </Reveal>
        <div className="flex flex-1 flex-col">
          {WHY_STAY_INN_REASONS.map((r, i) => (
            <Reveal key={r.title} delay={i * 90} className="flex gap-5 border-t border-line py-6 lg:gap-8 lg:py-10">
              <span className="v2-eyebrow pt-1 text-brand lg:pt-2">{String(i + 1).padStart(2, "0")}</span>
              <div className="flex flex-col gap-2 lg:gap-3">
                <h3 className="font-display text-[26px] leading-[1.16] font-semibold tracking-[-0.6px] text-ink-950 lg:text-[36px]">
                  {r.title.charAt(0) + r.title.slice(1).toLowerCase()}
                </h3>
                <p className="text-[16px] leading-[1.65] text-ink-500 lg:text-[18px]">{r.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────── ★ Life at Stay Inn ─────────── */

const EVENTS = [
  { tone: "bg-sky", icon: Tv, title: "Movie nights", mobile: "Movie nights", desc: "Big screen, popcorn and a full lounge every Friday.", when: "Fridays · 9pm" },
  { tone: "bg-sun", icon: Coffee, title: "Rooftop chai", mobile: "Rooftop chai", desc: "Sunset chai and good conversations on the terrace.", when: "Daily · 6pm" },
  { tone: "bg-mint", icon: BookOpen, title: "Study circles", mobile: "Study circles", desc: "Exam-season study groups in the quiet zone.", when: "Weekdays" },
  { tone: "bg-peach", icon: Users, title: "Welcome meet-ups", mobile: "Meet-ups", desc: "A dinner for new residents to meet everyone.", when: "Monthly" },
];

export function LifeSection() {
  return (
    <section className="bg-white">
      <div className={cn(SECTION, "flex flex-col gap-8 py-[88px] lg:gap-14 lg:py-[140px]")}>
        <SectionHeader
          number="★"
          eyebrow="Life at Stay Inn"
          title={
            <h2 className="font-display text-[30px] leading-[1.15] font-semibold tracking-[-1px] text-ink-950 lg:text-[64px] lg:leading-[1.04] lg:tracking-[-1.5px]">
              More than a bed — <br className="hidden lg:block" />
              <span className="text-brand">a community.</span>
            </h2>
          }
          aside="Make friends from day one. Our team hosts something every week — all included in your stay."
        />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
          {EVENTS.map((e, i) => (
            <ScrollTilt key={e.title} delay={(i % 4) * 0.08} from={12} lift={36}>
            <div className={cn("group flex h-[152px] flex-col justify-between rounded-[22px] p-[18px] transition-transform duration-500 hover:-translate-y-1 lg:h-[300px] lg:rounded-[28px] lg:p-7", e.tone)}>
              <span className="flex size-11 items-center justify-center rounded-full bg-white text-brand transition-transform duration-500 group-hover:scale-110 lg:size-14">
                <e.icon className="size-5 lg:size-6" strokeWidth={1.8} />
              </span>
              <div className="flex flex-col gap-2">
                <span className="font-display text-[18px] font-semibold tracking-[-0.3px] text-ink-950 lg:text-[28px] lg:leading-[1.2]">
                  <span className="lg:hidden">{e.mobile}</span>
                  <span className="hidden lg:inline">{e.title}</span>
                </span>
                <span className="hidden text-[16px] leading-[1.65] text-ink-500 lg:block">{e.desc}</span>
                <span className="w-fit text-[13px] font-medium text-brand lg:rounded-full lg:bg-white lg:px-3 lg:py-1.5">{e.when}</span>
              </div>
            </div>
            </ScrollTilt>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────── 05 Testimonials ─────────── */

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function Testimonial({ r, className }: { r: PublicReview; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-7 rounded-[28px] border border-line bg-white px-7 py-8 shadow-[0_24px_30px_rgba(8,10,13,0.18)] lg:px-9 lg:py-10", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/v2/icon-quote.svg" alt="" aria-hidden width={32} height={32} className="size-8" />
      <p className="font-display line-clamp-5 flex-1 text-[17px] leading-[1.2] font-semibold tracking-[-0.5px] text-ink-950">{r.comment}</p>
      <div className="flex items-center gap-3.5 border-t border-line pt-6">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[15px] font-semibold text-ink-950">{initials(r.guest_name) || "G"}</span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-[15px] font-semibold text-ink-950">{r.guest_name}</span>
          <span className="truncate text-[14px] text-ink-500">
            {reviewGuestRole(r.room_title)}
            {r.room_title ? ` · ${r.room_title}` : ""}
          </span>
        </div>
        <Stars rating={r.rating} />
      </div>
    </div>
  );
}

export function TestimonialsSection({ reviews, loading, googleWidgetId }: { reviews: PublicReview[]; loading: boolean; googleWidgetId: string }) {
  const shown = reviews.slice(0, 3);
  return (
    <section id="reviews" className="bg-sky">
      <div className={cn(SECTION, "flex flex-col gap-8 pt-[88px] pb-[88px] lg:gap-14 lg:pt-[120px] lg:pb-[140px]")}>
        <SectionHeader
          number="05"
          eyebrow="Residents"
          title={<StackedTitle inline line1="Loved by our" line2="residents." />}
          aside="Real feedback from guests who stayed with us."
        />
        {googleWidgetId ? (
          <GoogleReviewsEmbed widgetId={googleWidgetId} />
        ) : loading ? (
          <div className="grid gap-6 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className={cn("h-[300px] animate-pulse rounded-[28px] bg-white", i > 0 && "hidden md:block")} />
            ))}
          </div>
        ) : shown.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-ink-300 bg-white/60 px-6 py-14 text-center">
            <p className="font-display text-[22px] font-semibold">No reviews yet</p>
            <p className="mt-2 text-ink-500">Guest reviews appear here after our team publishes them.</p>
          </div>
        ) : (
          <>
            <div className="hidden gap-6 md:grid md:grid-cols-3">
              {shown.map((r, i) => (
                <ScrollTilt key={r.id} delay={i * 0.12} from={12} className="flex">
                  <Testimonial r={r} className="w-full" />
                </ScrollTilt>
              ))}
            </div>
            <div className="md:hidden">
              <SwipeRow count={shown.length}>
                {shown.map((r) => (
                  <Testimonial key={r.id} r={r} className="w-[calc(100vw-40px)] shrink-0 snap-start" />
                ))}
              </SwipeRow>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/* ─────────── 06 FAQ ─────────── */

export function HomeFaqSection() {
  const s = useSiteSettings();
  const items = s.faqs.slice(0, 4);
  if (!items.length) return null;
  return (
    <section className="bg-white">
      <div className={cn(SECTION, "flex flex-col gap-6 py-[88px] lg:flex-row lg:gap-24 lg:py-[140px]")}>
        <Reveal className="flex flex-col gap-7 lg:w-[400px] lg:shrink-0">
          <Eyebrow number="06">FAQ</Eyebrow>
          <h2 className="font-display text-[30px] leading-[1.15] font-semibold tracking-[-1px] text-ink-950 lg:text-[48px] lg:leading-[1.1]">
            Questions, <span className="text-brand lg:text-[68px] lg:leading-[1.02] lg:tracking-[-1.5px]">answered.</span>
          </h2>
          <p className="hidden text-[18px] leading-[1.65] text-ink-500 lg:block">{s.faqIntro || "Can't find what you're looking for? We usually reply on WhatsApp within minutes."}</p>
          <div className="hidden lg:block">
            <PillLink href={s.whatsapp_url || "/contact"} target={s.whatsapp_url ? "_blank" : undefined} variant="dark">
              {s.whatsapp_url ? "Chat on WhatsApp" : "Contact us"}
            </PillLink>
          </div>
        </Reveal>
        <Reveal delay={100} className="min-w-0 flex-1">
          <FaqList items={items} />
          <div className="mt-6 flex flex-col gap-3 lg:mt-8 lg:flex-row lg:items-center">
            <div className="lg:hidden">
              <PillLink href={s.whatsapp_url || "/contact"} target={s.whatsapp_url ? "_blank" : undefined} variant="dark" block>
                {s.whatsapp_url ? "Chat on WhatsApp" : "Contact us"}
              </PillLink>
            </div>
            <Link href="/faq" className="text-[15px] font-semibold text-brand hover:underline">
              See all questions →
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
