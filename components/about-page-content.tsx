"use client";

import { useEffect, useState } from "react";
import { Heart, ShieldCheck, Sparkles, Users, type LucideIcon } from "lucide-react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { CtaBand, PhotoHero } from "@/components/v2/sections";
import { Eyebrow, Reveal } from "@/components/v2/ui";
import { fetchPublicFacilities } from "@/lib/facilities-api";
import type { AboutValueIcon } from "@/lib/about-page";
import { cn } from "@/lib/utils";

const VALUE_ICONS: Record<AboutValueIcon, LucideIcon> = {
  heart: Heart,
  "shield-check": ShieldCheck,
  sparkles: Sparkles,
  users: Users,
};
const VALUE_TONES = ["bg-sun", "bg-white", "bg-white", "bg-white"];

/** Split "Ready to find your seat?" → ["Ready to find", "your seat?"] for the two-tone CTA headline. */
function splitTail(text: string, words = 2): [string, string] {
  const parts = text.trim().split(/\s+/);
  if (parts.length <= words) return ["", text.trim()];
  return [parts.slice(0, -words).join(" "), parts.slice(-words).join(" ")];
}

/** "4.8" + "/5" → "4.8/5 · Average rating"; "1" + "Locations" → "1 Location". */
function tidyStat(st: { k: string; v: string }) {
  const k = st.k.trim();
  const v = st.v.trim();
  if (/^\/\s*\d+$/.test(v)) return { k: `${k}${v.replace(/\s/g, "")}`, v: "Average rating" };
  if (k === "1" && /[^s]s$/i.test(v) && !/\s/.test(v)) return { k, v: v.slice(0, -1) };
  return { k, v };
}

/** About page from dashboard Website → About, laid out per Figma V2 "About". */
export function AboutPageContent() {
  const s = useSiteSettings();
  const [facilitiesCount, setFacilitiesCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchPublicFacilities().then((f) => !cancelled && setFacilitiesCount(f.length));
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = [
    ...(s.aboutShowMissionStats
      ? [
          { k: s.aboutStat1Value, v: s.aboutStat1Label },
          { k: s.aboutStat2Value, v: s.aboutStat2Label },
          { k: s.aboutStat3Value, v: s.aboutStat3Label },
        ]
      : []),
    ...(s.aboutShowBrokerage ? [{ k: s.aboutBrokerageValue, v: s.aboutBrokerageLabel }] : []),
    ...(facilitiesCount ? [{ k: String(facilitiesCount), v: "Facilities included" }] : []),
  ]
    .filter((x) => x.k.trim() || x.v.trim())
    .map(tidyStat)
    .slice(0, 4);

  const values = s.aboutValues.filter((v) => v.title || v.desc).slice(0, 4);
  const [ctaA, ctaB] = splitTail(s.aboutCtaHeading || "Come meet the team.");
  const officeHoursShort = s.officeHours.includes("·") ? s.officeHours.split("·").pop()!.trim() : s.officeHours;

  return (
    <>
      <PhotoHero
        seoSuffix="— about Stay Inn Hostels, Lahore"
        image="/v2/hero.png"
        eyebrow={s.aboutBadgeText || "About us"}
        height="lg"
        before={s.aboutTitleLine1 || "A home base for students"}
        accent={s.aboutTitleAccent || "and young professionals."}
        intro={s.aboutIntro}
      />

      {s.aboutMissionHeading || s.aboutMissionParagraph1 || s.aboutMissionParagraph2 ? (
        <section className="bg-white">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-5 py-[88px] lg:gap-16 lg:px-16 lg:py-[140px]">
            <Reveal>
              <Eyebrow number="01">Our story</Eyebrow>
            </Reveal>
            {s.aboutMissionHeading ? (
              <Reveal delay={80}>
                <p className="font-display max-w-[1200px] text-[30px] leading-[1.15] font-semibold tracking-[-1px] text-ink-950 lg:text-[52px] lg:leading-[1.1]">
                  {s.aboutMissionHeading}
                </p>
              </Reveal>
            ) : null}
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-24">
              {[s.aboutMissionParagraph1, s.aboutMissionParagraph2].filter(Boolean).map((p, i) => (
                <Reveal key={i} delay={140 + i * 80}>
                  <p className="text-[16px] leading-[1.7] text-ink-500 lg:text-[18px]">{p}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {stats.length ? (
        <section className="bg-sky">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-8 px-5 py-14 lg:flex lg:justify-between lg:px-16 lg:py-[88px]">
            {stats.map((st, i) => (
              <Reveal key={`${st.k}-${i}`} delay={i * 80} className="flex flex-col gap-1.5">
                <span className="font-display text-[40px] leading-none font-semibold tracking-[-1px] text-ink-950 lg:text-[52px]">{st.k}</span>
                <span className="text-[13px] font-medium text-ink-500">{st.v}</span>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {values.length ? (
        <section className="bg-cloud">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-5 py-[88px] lg:gap-14 lg:px-16 lg:py-[120px]">
            <Reveal className="flex flex-col gap-6">
              <Eyebrow number="02">{s.aboutValuesBadge || "What we stand for"}</Eyebrow>
              <h2 className="font-display max-w-[640px] text-[34px] leading-[1.08] font-semibold tracking-[-1px] text-ink-950 lg:text-[52px]">
                {s.aboutValuesHeading || "What we stand for"}
              </h2>
            </Reveal>
            <div className={cn("grid gap-4 sm:grid-cols-2 lg:gap-5", values.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
              {values.map((v, i) => {
                const Icon = VALUE_ICONS[v.icon] ?? Heart;
                return (
                  <Reveal
                    key={`${v.title}-${i}`}
                    delay={i * 90}
                    className={cn("group flex min-h-[210px] flex-col justify-between rounded-[28px] p-7 sm:min-h-[300px] transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-elevate)] lg:min-h-[376px] lg:p-8", VALUE_TONES[i])}
                  >
                    <div className="flex items-start justify-between">
                      <span className="v2-eyebrow text-brand">{String(i + 1).padStart(2, "0")}</span>
                      <Icon className={cn("size-6 transition-transform duration-500 group-hover:scale-110", i === 0 ? "text-brand" : "text-ink-950")} strokeWidth={1.7} />
                    </div>
                    <div>
                      <h3 className="font-display text-[28px] leading-[1.15] font-semibold tracking-[-0.6px] text-ink-950 lg:text-[34px]">{v.title}</h3>
                      <p className="mt-4 text-[16px] leading-[1.6] text-ink-500 lg:min-h-[4.8em]">{v.desc}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {s.aboutNearby.length ? (
        <section className="bg-white">
          <div className="mx-auto flex max-w-[1440px] flex-col items-center gap-10 px-5 py-[88px] lg:flex-row lg:gap-20 lg:px-16 lg:py-[140px]">
            <Reveal className="group w-full overflow-hidden rounded-[28px] lg:w-[640px] lg:shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/v2/hero.png" alt="" aria-hidden loading="lazy" className="h-[320px] w-full object-cover transition-transform duration-[1.4s] group-hover:scale-105 lg:h-[520px]" />
            </Reveal>
            <Reveal delay={120} className="flex w-full flex-col gap-6">
              <Eyebrow number="03">Prime location</Eyebrow>
              <h2 className="font-display text-[32px] leading-[1.1] font-semibold tracking-[-1px] text-ink-950 lg:text-[44px]">
                Walking distance to <span className="text-brand lg:text-[56px]">everything</span> that matters.
              </h2>
              <ul className="mt-2 flex flex-col">
                {s.aboutNearby.map((n) => (
                  <li key={n.place} className="flex items-center justify-between gap-4 border-b border-line py-5 text-[16px]">
                    <span className="font-medium text-ink-950">{n.place}</span>
                    <span className="text-[14px] text-ink-500">{n.distance}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>
      ) : null}

      <CtaBand
        chip={`Tours daily  ·  ${officeHoursShort}`}
        before={ctaA || "Come meet"}
        accent={ctaB}
        primary={s.aboutCtaPrimaryLabel ? { label: s.aboutCtaPrimaryLabel, href: s.aboutCtaPrimaryHref || "/rooms" } : { label: "Book your seat", href: "/booking" }}
        secondary={s.aboutCtaShowSecondary && s.aboutCtaSecondaryLabel ? { label: s.aboutCtaSecondaryLabel, href: s.aboutCtaSecondaryHref || "/contact" } : null}
      />
    </>
  );
}
