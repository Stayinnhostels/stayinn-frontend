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
      <section className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-10 px-5 py-16 lg:grid-cols-[300px_1fr] lg:gap-24 lg:px-16 lg:py-[120px]">
        <nav className="hidden self-start lg:sticky lg:top-32 lg:block" aria-label="On this page">
          <p className="v2-eyebrow text-ink-500">On this page</p>
          <ul className="mt-4 flex flex-col gap-1">
            {sections.map((x, i) => (
              <li key={x.id}>
                <a
                  href={`#${x.id}`}
                  className={cn(
                    "flex items-center gap-3 rounded-[14px] px-4 py-2.5 text-[15px] transition-colors",
                    active === x.id ? "bg-cloud font-medium text-ink-950" : "text-ink-500 hover:text-ink-950",
                  )}
                >
                  <span className="v2-eyebrow text-brand">{String(i + 1).padStart(2, "0")}</span>
                  {x.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {/* Mobile: the side nav is hidden, so keep a swipeable section strip under the header. */}
        <nav className="sticky top-[76px] z-20 -mx-5 -my-6 border-b border-line bg-white/90 px-5 py-3 backdrop-blur-xl lg:hidden" aria-label="Sections">
          <div className="v2-no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
            {sections.map((x) => (
              <a
                key={x.id}
                href={`#${x.id}`}
                className={cn(
                  "shrink-0 rounded-full px-4 py-2 text-[13px] font-medium whitespace-nowrap transition-colors",
                  active === x.id ? "bg-ink-950 text-white" : "border border-line text-ink-700",
                )}
              >
                {x.title}
              </a>
            ))}
          </div>
        </nav>
        <div className="flex min-w-0 flex-col">
          {sections.map((x, i) => (
            <Reveal key={x.id} as="section" id={x.id} className={cn("scroll-mt-40 py-10 first:pt-0 lg:scroll-mt-32", i > 0 && "border-t border-line")}>
              <h2 className="flex items-baseline gap-4">
                <span className="v2-eyebrow text-brand">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-[28px] font-semibold tracking-[-0.6px] text-ink-950 lg:text-[36px]">{x.title}</span>
              </h2>
              <CheckList large className="mt-6" items={x.items} />
            </Reveal>
          ))}
          <p className="mt-6 text-[14px] text-ink-500">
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
