"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { PhotoHero } from "@/components/v2/sections";
import { CheckList, Reveal } from "@/components/v2/ui";
import {
  STAY_SECURITY_NOTICE_POLICY,
  cancellationPolicyDescription,
  cancellationPolicyTitle,
  formatTime24h,
  parseHouseRulesLines,
} from "@/lib/booking-rules";
import { cn } from "@/lib/utils";

/** Booking rules from dashboard Settings → Booking, laid out per Figma V2 "Booking Rules". */
export function BookingRulesContent() {
  const s = useSiteSettings();
  const houseRules = parseHouseRulesLines(s.houseRules);
  const windowLabel =
    s.cancellationWindowHours >= 24
      ? `${Math.round(s.cancellationWindowHours / 24)} days (${s.cancellationWindowHours} hours)`
      : `${s.cancellationWindowHours} hours`;

  const sections = [
    {
      id: "booking",
      title: "Booking & payment",
      items: [
        "Book one or more seats online — pay nothing upfront.",
        "We confirm your booking via WhatsApp or phone within a few hours.",
        `Bookings open up to ${s.advanceBookingDays} days before move-in.`,
        `Deposit required: ${s.depositPercent}% of total rent, plus a refundable security deposit collected once at check-in.`,
      ],
    },
    {
      id: "check-in",
      title: "Check-in",
      items: [
        "Bring a valid CNIC or student ID for every resident.",
        `Check-in from ${formatTime24h(s.checkInTime)} · check-out by ${formatTime24h(s.checkOutTime)}.`,
        "Keys / biometric access are issued on arrival.",
      ],
    },
    {
      id: "house-rules",
      title: "House rules",
      items: [
        `Quiet hours ${formatTime24h(s.quietHoursStart)} – ${formatTime24h(s.quietHoursEnd)}.`,
        ...houseRules,
        s.smokingAllowed ? "Smoking only in designated areas." : "No smoking inside the building.",
        s.allowPets ? "Pets are welcome." : "Pets are not allowed.",
        s.allowChildren ? "Children are welcome with a guardian." : "Children are not accommodated.",
      ],
    },
    {
      id: "cancellation",
      title: "Cancellation",
      items: [
        `${cancellationPolicyTitle(s.cancellationPolicy)} policy — ${cancellationPolicyDescription(s.cancellationPolicy, s.cancellationWindowHours)}`,
        `Free cancellation window: ${windowLabel}.`,
      ],
    },
    {
      id: "moving-out",
      title: "Moving out",
      items: [
        `Stays run from ${s.minStay} to ${s.maxStay} ${s.maxStay === 1 ? "month" : "months"}.`,
        ...STAY_SECURITY_NOTICE_POLICY.paragraphs,
      ],
    },
  ];

  const facts = [
    { label: "Check-in", value: `From ${formatTime24h(s.checkInTime)}` },
    { label: "Check-out", value: `By ${formatTime24h(s.checkOutTime)}` },
    { label: "Deposit", value: `${s.depositPercent}% of rent` },
    { label: "Free cancellation", value: `${s.cancellationWindowHours} hours` },
  ];

  const [active, setActive] = useState(sections[0].id);
  useEffect(() => {
    const els = sections.map((x) => document.getElementById(x.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <PhotoHero
        seoSuffix="— Stay Inn Hostels booking rules and house policies"
        image="/v2/why-photo.png"
        eyebrow="Booking rules"
        height="sm"
        before="The fine print,"
        accent="made simple."
        intro="Everything you need to know before you move in — clear, fair and transparent."
      />
      {/* Mobile: section strip under the header */}
      <nav className="sticky top-[76px] z-20 border-b border-line bg-white/90 backdrop-blur-xl lg:hidden" aria-label="Sections">
        <div className="v2-no-scrollbar flex gap-1 overflow-x-auto px-5">
          {sections.map((x) => (
            <a
              key={x.id}
              href={`#${x.id}`}
              className={cn(
                "relative shrink-0 px-3 py-3.5 text-[14px] whitespace-nowrap transition-colors",
                active === x.id ? "font-medium text-ink-950" : "text-ink-500",
              )}
            >
              {x.title}
              <span className={cn("absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-ink-950", active === x.id ? "opacity-100" : "opacity-0")} />
            </a>
          ))}
        </div>
      </nav>

      <section className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-10 px-5 py-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-20 lg:px-16 lg:py-16">
        <nav className="hidden self-start lg:sticky lg:top-32 lg:block" aria-label="On this page">
          <p className="v2-eyebrow text-ink-500">On this page</p>
          <ul className="mt-5 flex flex-col border-l border-line">
            {sections.map((x, i) => (
              <li key={x.id}>
                <a
                  href={`#${x.id}`}
                  className={cn(
                    "-ml-px flex items-center gap-3 border-l-2 py-2.5 pl-4 text-[15px] transition-colors",
                    active === x.id ? "border-brand font-medium text-ink-950" : "border-transparent text-ink-500 hover:text-ink-950",
                  )}
                >
                  <span className={cn("v2-eyebrow text-[11px]", active === x.id ? "text-brand" : "text-ink-300")}>{String(i + 1).padStart(2, "0")}</span>
                  {x.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 max-w-[860px]">
          <Reveal className="grid grid-cols-2 border-y border-line sm:grid-cols-4">
            {facts.map((f, i) => (
              <div key={f.label} className={cn("py-4 sm:px-5 sm:first:pl-0", i % 2 === 1 && "pl-4 sm:pl-5", i > 0 && "sm:border-l sm:border-line", i >= 2 && "border-t border-line sm:border-t-0")}>
                <p className="text-[13px] text-ink-500">{f.label}</p>
                <p className="mt-0.5 text-[16px] font-semibold text-ink-950">{f.value}</p>
              </div>
            ))}
          </Reveal>

          {sections.map((x, i) => (
            <Reveal key={x.id} as="section" id={x.id} className={cn("scroll-mt-36 py-8 lg:scroll-mt-32 lg:py-10", i > 0 && "border-t border-line")}>
              <h2 className="flex items-baseline gap-3">
                <span className="v2-eyebrow text-brand">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-[24px] leading-[1.15] font-semibold tracking-[-0.5px] text-ink-950 lg:text-[30px]">{x.title}</span>
              </h2>
              <CheckList className={cn("mt-5", x.items.length > 5 && "sm:grid sm:grid-cols-2 sm:gap-x-10")} items={x.items} />
            </Reveal>
          ))}

          <p className="border-t border-line pt-6 text-[14px] text-ink-500">
            Also see our{" "}
            <Link href="/terms" className="font-medium text-brand hover:underline">
              Terms &amp; Conditions
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="font-medium text-brand hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
