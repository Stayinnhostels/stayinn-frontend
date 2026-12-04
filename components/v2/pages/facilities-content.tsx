"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Clock } from "lucide-react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { CtaBand, PhotoHero, SectionHeader } from "@/components/v2/sections";
import { Eyebrow, Reveal } from "@/components/v2/ui";
import { fetchPublicFacilities, type PublicFacility } from "@/lib/facilities-api";
import { resolveFacilityIcon } from "@/lib/resolve-facility-icon";
import { formatTime24h } from "@/lib/booking-rules";
import { cn } from "@/lib/utils";

const SPACES = [
  {
    img: "/v2/hero.png",
    label: "Lounge & café",
    title: "The living room you",
    accent: "always wanted.",
    body: "Warm light, deep sofas and the best chai in the building. Meet residents, or just read in peace.",
    chips: ["Open 24 hours", "Café 8am – 11pm"],
  },
  {
    img: "/v2/tile-rooftop.png",
    label: "Rooftop terrace",
    title: "Golden hour,",
    accent: "every evening.",
    body: "String lights, floor cushions and a view over Lahore’s skyline. Movie nights on weekends.",
    chips: ["Open 6am – 11pm", "Community events"],
  },
  {
    img: "/v2/tile-study.png",
    label: "Quiet study zone",
    title: "Focus,",
    accent: "guaranteed.",
    body: "Long desks, task lamps and a strict silence policy — built for exam season and deadlines.",
    chips: ["Open 24 hours", "Silent policy"],
  },
];

function SpaceRow({ s, flip }: { s: (typeof SPACES)[number]; flip: boolean }) {
  return (
    <div className={cn("flex flex-col items-center gap-8 lg:gap-16", flip ? "lg:flex-row-reverse" : "lg:flex-row")}>
      <Reveal className="group w-full overflow-hidden rounded-[28px] lg:w-[700px] lg:shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={s.img} alt={s.label} loading="lazy" className="h-[300px] w-full object-cover transition-transform duration-[1.4s] group-hover:scale-105 lg:h-[480px]" />
      </Reveal>
      <Reveal delay={120} className="flex w-full flex-col gap-5">
        <span className="v2-eyebrow text-brand">{s.label}</span>
        <h3 className="font-display text-[32px] leading-[1.08] font-semibold tracking-[-1px] text-ink-950 lg:text-[48px]">
          {s.title} <br className="hidden lg:block" />
          <span className="text-brand lg:text-[60px] lg:leading-[1.02]">{s.accent}</span>
        </h3>
        <p className="max-w-[520px] text-[16px] leading-[1.65] text-ink-500 lg:text-[18px]">{s.body}</p>
        <div className="flex flex-wrap gap-2">
          {s.chips.map((c) => (
            <span key={c} className="inline-flex items-center gap-2 rounded-full border border-line py-2 pr-4 pl-3 text-[13px] font-medium text-ink-950">
              <Clock className="size-4" strokeWidth={1.8} /> {c}
            </span>
          ))}
        </div>
      </Reveal>
    </div>
  );
}

function Stat({ value, label, delay }: { value: ReactNode; label: string; delay: number }) {
  return (
    <Reveal delay={delay} className="flex flex-col gap-1.5">
      <span className="font-display text-[40px] leading-none font-semibold tracking-[-1px] text-ink-950 lg:text-[52px]">{value}</span>
      <span className="text-[13px] font-medium text-ink-500">{label}</span>
    </Reveal>
  );
}

const hourOnly = (t: string) => formatTime24h(t).replace(":00", "").replace(" ", "").toLowerCase();

export function FacilitiesContent() {
  const s = useSiteSettings();
  const [facilities, setFacilities] = useState<PublicFacility[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchPublicFacilities().then((f) => !cancelled && setFacilities(f));
    return () => {
      cancelled = true;
    };
  }, []);

  const count = facilities?.length ?? 0;
  const officeHoursShort = s.officeHours.includes("·") ? s.officeHours.split("·").pop()!.trim() : s.officeHours;

  return (
    <>
      <PhotoHero
        seoSuffix="— hostel facilities at Stay Inn Hostels, Lahore"
        image="/v2/tile-rooftop.png"
        eyebrow="Facilities"
        height="lg"
        before="Everything included."
        accent="Nothing to set up."
        intro={`${count ? `${count} facilities come` : "Facilities come"} with every seat, so moving in takes a suitcase, not a shopping list.`}
      />

      <section className="bg-cloud">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-5 py-[88px] lg:gap-14 lg:px-16 lg:py-[120px]">
          <SectionHeader
            number="01"
            eyebrow="Included"
            title={
              <h2 className="font-display text-[36px] leading-[1.05] font-semibold tracking-[-1px] text-ink-950 lg:text-[48px]">
                The full <span className="text-brand lg:text-[68px]">list.</span>
              </h2>
            }
            aside="No add-on fees, no surprises — this is what your monthly rate covers."
          />
          {facilities === null ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-[110px] animate-pulse rounded-[22px] bg-white sm:h-[232px] sm:rounded-[28px]" />
              ))}
            </div>
          ) : facilities.length === 0 ? (
            <p className="rounded-[28px] border border-dashed border-ink-300 bg-white p-12 text-center text-ink-500">Facilities will appear here soon.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
              {facilities.map((f, i) => {
                const Icon = resolveFacilityIcon(f.icon);
                return (
                  <Reveal key={f.id} delay={(i % 4) * 70} className="group flex items-start gap-4 rounded-[22px] bg-white p-5 transition-[background-color,transform,box-shadow] duration-500 hover:-translate-y-1 hover:bg-sky hover:shadow-[var(--shadow-elevate)] sm:min-h-[200px] sm:flex-col sm:justify-between sm:gap-10 sm:rounded-[28px] sm:p-6 lg:min-h-[232px] lg:p-7">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand transition-colors duration-500 group-hover:bg-brand group-hover:text-white">
                      <Icon className="size-5" strokeWidth={1.8} />
                    </span>
                    <div>
                      <h3 className="text-[18px] leading-[1.3] font-semibold tracking-[-0.3px] text-ink-950 sm:text-[22px]">{f.title}</h3>
                      <p className="mt-1 text-[14px] sm:mt-2 leading-[1.55] text-ink-500">{f.description}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-14 px-5 py-[88px] lg:gap-24 lg:px-16 lg:py-[120px]">
          <Reveal className="flex flex-col gap-6">
            <Eyebrow number="02">Spaces</Eyebrow>
            <h2 className="font-display max-w-[700px] text-[34px] leading-[1.08] font-semibold tracking-[-1px] text-ink-950 lg:text-[48px]">
              Rooms to study, <span className="text-brand lg:text-[64px]">unwind</span> and connect.
            </h2>
          </Reveal>
          {SPACES.map((sp, i) => (
            <SpaceRow key={sp.label} s={sp} flip={i % 2 === 1} />
          ))}
        </div>
      </section>

      <section className="bg-sky">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-8 px-5 py-14 lg:flex lg:justify-between lg:px-16 lg:py-[88px]">
          <Stat value={officeHoursShort.replace(/\s/g, "")} label="Reception, daily" delay={0} />
          <Stat value={hourOnly(s.checkInTime)} label="Check-in from" delay={80} />
          <Stat value={hourOnly(s.checkOutTime)} label="Check-out by" delay={160} />
          <Stat value={`${hourOnly(s.quietHoursStart)}–${hourOnly(s.quietHoursEnd)}`} label="Quiet hours" delay={240} />
        </div>
      </section>

      <div className="pt-20 lg:pt-[120px]">
        <CtaBand chip={`Tours daily  ·  ${officeHoursShort}`} before="See it" accent="for yourself." />
      </div>
    </>
  );
}
