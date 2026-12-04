"use client";

import { forwardRef, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Minus, Plus, ShieldCheck, Users } from "lucide-react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { PillButton, PillLink, Stars } from "@/components/v2/ui";
import { V2Select, type V2Option } from "@/components/v2/select";
import { HeroExit, Parallax } from "@/components/v2/motion3d";
import { resolveHeroImageSrc } from "@/lib/homepage-hero";
import { ROOM_TYPES } from "@/lib/rooms-api";
import { addDaysIso, buildStaySearchQuery, clampMoveInDate, parseIsoDate, todayIsoDate } from "@/lib/stay-dates";
import { cn } from "@/lib/utils";

const STAY_OPTIONS = [1, 2, 3, 6, 12] as const;

export function formatMoveInLabel(iso: string, short = false) {
  const d = parseIsoDate(iso);
  if (!d) return iso;
  return d.toLocaleDateString("en-GB", short ? { day: "numeric", month: "short" } : { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

/** Months → check-out ISO (used for the /rooms availability search). */
export function checkOutForMonths(moveIn: string, months: number) {
  const d = parseIsoDate(moveIn);
  if (!d) return addDaysIso(moveIn, months * 30);
  d.setMonth(d.getMonth() + months);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

type BarFieldProps = { label: string; value: string; className?: string; children?: React.ReactNode } & Omit<React.ComponentPropsWithoutRef<"button">, "value" | "children">;

/** One segment of the booking bar. A button so it can open the V2 dropdown (or the date picker). */
const BarField = forwardRef<HTMLButtonElement, BarFieldProps>(function BarField({ label, value, className, children, ...rest }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      {...rest}
      className={cn("group relative flex min-w-0 flex-col items-start gap-1.5 rounded-full px-[22px] py-2.5 text-left transition-colors hover:bg-cloud data-[state=open]:bg-cloud", className)}
    >
      <span className="v2-eyebrow text-brand">{label}</span>
      <span className="flex max-w-full items-center gap-2 text-[15px] leading-[1.2] font-semibold whitespace-nowrap text-ink-950">
        <span className="truncate">{value}</span>
        <ChevronDown className="size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180" />
      </span>
      {children}
    </button>
  );
});

/** Compact (mobile) field: label above value, opens the V2 dropdown. */
const MiniField = forwardRef<HTMLButtonElement, BarFieldProps>(function MiniField({ label, value, className, children, ...rest }, ref) {
  return (
    <button ref={ref} type="button" {...rest} className={cn("group relative flex flex-col items-start gap-1 text-left", className)}>
      <span className="v2-eyebrow text-brand">{label}</span>
      <span className="flex items-center gap-2 text-[15px] font-semibold text-ink-950">
        {value} <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" />
      </span>
      {children}
    </button>
  );
});

const STAY_SELECT: V2Option[] = STAY_OPTIONS.map((m) => ({ value: String(m), label: `${m} ${m === 1 ? "month" : "months"}` }));
const TYPE_SELECT: V2Option[] = [{ value: "", label: "Any type" }, ...ROOM_TYPES.map((t) => ({ value: t, label: t }))];

/** Figma "V2 Booking Bar": move-in, length of stay, room type and seats → /rooms availability search. */
export function BookingBar({ compact }: { compact?: boolean }) {
  const router = useRouter();
  const today = useMemo(() => todayIsoDate(), []);
  const [moveIn, setMoveIn] = useState(today);
  const [months, setMonths] = useState(3);
  const [type, setType] = useState("");
  const [seats, setSeats] = useState(1);
  const dateRef = useRef<HTMLInputElement>(null);

  function search() {
    const q = new URLSearchParams(buildStaySearchQuery({ checkIn: moveIn, checkOut: checkOutForMonths(moveIn, months), seats }));
    q.set("months", String(months));
    if (type) q.set("type", type);
    router.push(`/rooms?${q.toString()}`);
  }

  const openDate = () => {
    const el = dateRef.current;
    if (!el) return;
    try {
      el.showPicker();
    } catch {
      el.focus();
    }
  };

  const selectCls = "absolute inset-0 size-full cursor-pointer appearance-none opacity-0";
  const stepBtn =
    "flex size-7 items-center justify-center rounded-full border border-line text-ink-950 transition-colors hover:border-ink-950 disabled:opacity-40 disabled:hover:border-line";

  const dateInput = (
    <input
      ref={dateRef}
      type="date"
      min={today}
      value={moveIn}
      aria-label="Move-in date"
      onChange={(e) => setMoveIn(clampMoveInDate(e.target.value || today))}
      className={cn(selectCls, "pointer-events-none")}
      tabIndex={-1}
    />
  );
  const monthsLabel = `${months} ${months === 1 ? "month" : "months"}`;

  if (compact) {
    return (
      <div className="w-full rounded-[28px] bg-white p-5 shadow-[0_24px_30px_rgba(8,10,13,0.18)]">
        <div className="grid grid-cols-2 gap-x-4 gap-y-4">
          <div className="relative flex flex-col gap-1" onClick={openDate}>
            <span className="v2-eyebrow text-brand">Move-in</span>
            <span className="flex items-center gap-2 text-[15px] font-semibold">
              {formatMoveInLabel(moveIn, true)} <ChevronDown className="size-4" />
            </span>
            {dateInput}
          </div>
          <V2Select value={String(months)} options={STAY_SELECT} onChange={(v) => setMonths(Number(v))} title="Length of stay" minWidth={180}>
            <MiniField label="Stay" value={monthsLabel} aria-label="Length of stay" />
          </V2Select>
          <V2Select value={type} options={TYPE_SELECT} onChange={setType} title="Room type" minWidth={180}>
            <MiniField label="Room type" value={type || "Any"} aria-label="Room type" />
          </V2Select>
          <div className="flex flex-col gap-1">
            <span className="v2-eyebrow text-brand">Seats</span>
            <span className="flex items-center gap-2 text-[15px] font-semibold">
              <button type="button" className={stepBtn} disabled={seats <= 1} onClick={() => setSeats((s) => Math.max(1, s - 1))} aria-label="Fewer seats">
                <Minus className="size-3.5" />
              </button>
              {seats} <Users className="size-4" />
              <button type="button" className={stepBtn} disabled={seats >= 4} onClick={() => setSeats((s) => Math.min(4, s + 1))} aria-label="More seats">
                <Plus className="size-3.5" />
              </button>
            </span>
          </div>
        </div>
        <PillButton block className="mt-4" onClick={search}>
          Check availability
        </PillButton>
      </div>
    );
  }

  return (
    <div className="flex w-full items-center rounded-full border border-line bg-white p-2.5 shadow-[0_24px_30px_rgba(8,10,13,0.18)]">
      <div className="relative flex min-w-0 flex-1">
        <BarField label="Move-in" value={formatMoveInLabel(moveIn)} className="flex-1" onClick={openDate} aria-label="Move-in date" />
        {dateInput}
      </div>
      <span className="h-10 w-px bg-line" />
      <V2Select value={String(months)} options={STAY_SELECT} onChange={(v) => setMonths(Number(v))} title="Length of stay">
        <BarField label="Length of stay" value={monthsLabel} className="flex-1" aria-label="Length of stay" />
      </V2Select>
      <span className="h-10 w-px bg-line" />
      <V2Select value={type} options={TYPE_SELECT} onChange={setType} title="Room type">
        <BarField label="Room type" value={type || "Any type"} className="flex-1" aria-label="Room type" />
      </V2Select>
      <span className="h-10 w-px bg-line" />
      <div className="flex shrink-0 flex-col gap-1.5 px-[22px]">
        <span className="v2-eyebrow text-brand">Seats</span>
        <div className="-my-[5px] flex items-center gap-3.5">
          <button type="button" className={stepBtn} disabled={seats <= 1} onClick={() => setSeats((s) => Math.max(1, s - 1))} aria-label="Fewer seats">
            <Minus className="size-3.5" />
          </button>
          <span className="w-3 text-center text-[15px] font-semibold">{seats}</span>
          <button type="button" className={stepBtn} disabled={seats >= 4} onClick={() => setSeats((s) => Math.min(4, s + 1))} aria-label="More seats">
            <Plus className="size-3.5" />
          </button>
        </div>
      </div>
      <PillButton onClick={search}>Check availability</PillButton>
    </div>
  );
}

function splitTagline(tagline: string): [string, string] {
  const t = tagline.trim();
  const i = t.indexOf(",");
  if (i > 0) {
    const second = t.slice(i + 1).trim();
    return [`${t.slice(0, i)},`, /[.!?]$/.test(second) ? second : `${second}.`];
  }
  const words = t.split(/\s+/);
  const half = Math.ceil(words.length / 2);
  return [words.slice(0, half).join(" "), `${words.slice(half).join(" ")}`];
}

export function HomeHero({ rating }: { rating: number | null }) {
  const s = useSiteSettings();
  const [line1, line2] = splitTagline(s.tagline || "Live your journey, stay with us");
  const location = [s.address, s.country].filter(Boolean).join(", ");
  const chip = [s.heroShowTrustBadge ? s.heroTrustTitle : "", location].filter(Boolean).join("  ·  ");

  return (
    <section className="relative flex min-h-[900px] flex-col overflow-hidden bg-ink-950 lg:h-[960px] lg:min-h-0">
      <div className="absolute inset-0 overflow-hidden">
        <Parallax speed={0.2} scale={1.2}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resolveHeroImageSrc(s.heroImageUrl)}
            alt={s.heroImageAlt || s.hotelName}
            className="v2-hero-img absolute inset-0 size-full object-cover"
            fetchPriority="high"
          />
        </Parallax>
      </div>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(13,20,31,0.55) 0%, rgba(13,20,31,0) 60%), linear-gradient(180deg, rgba(8,9,12,0.06) 0%, rgba(8,9,12,0.62) 100%)",
        }}
      />

      <HeroExit className="relative mt-auto w-full">
      <div className="relative mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-5 pb-6 lg:gap-11 lg:px-16 lg:pb-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-[860px] flex-col gap-5 lg:gap-7">
            {chip ? (
              <span className="v2-glass v2-rise inline-flex w-fit items-center gap-2 rounded-full py-[9px] pr-4 pl-3.5 text-[13px] leading-[1.25] font-medium whitespace-pre text-white">
                <ShieldCheck className="size-4" /> {chip}
              </span>
            ) : null}
            <h1 className="font-display font-semibold text-white">
              <span className="v2-rise block text-[40px] leading-none tracking-[-1.5px] sm:text-[64px] lg:text-[84px] lg:tracking-[-2px]" style={{ ["--v2-delay" as string]: "80ms" }}>
                {line1}
              </span>
              <span
                className="v2-rise block text-[44px] leading-[0.94] tracking-[-1.5px] text-brand-400 sm:text-[92px] lg:text-[128px] lg:tracking-[-3px]"
                style={{ ["--v2-delay" as string]: "160ms" }}
              >
                {line2}
              </span>
              <span className="sr-only"> — Stay Inn Hostels, an affordable hostel in Lahore for students and working professionals</span>
            </h1>
            <p className="v2-rise max-w-[580px] text-[16px] leading-[1.6] text-pretty text-[#e5e9f0] lg:text-[18px] lg:leading-[1.65]" style={{ ["--v2-delay" as string]: "240ms" }}>
              {s.description}
            </p>
            <div className="v2-rise flex flex-col gap-3 sm:flex-row" style={{ ["--v2-delay" as string]: "320ms" }}>
              <PillLink href={s.heroPrimaryCtaHref || "/booking"} block className="sm:w-auto">
                {s.heroPrimaryCtaLabel || "Book your seat"}
              </PillLink>
              <PillLink href={s.heroSecondaryCtaHref || "/rooms"} variant="glass" block className="sm:w-auto">
                {s.heroSecondaryCtaLabel || "Explore rooms"}
              </PillLink>
            </div>
          </div>

          {s.heroShowTrustBadge && s.heroTrustSubtitle ? (
            <div
              className="v2-rise v2-float hidden w-[300px] flex-col gap-4 rounded-[24px] bg-white p-6 shadow-[var(--shadow-elevate)] lg:flex"
              style={{ ["--v2-delay" as string]: "420ms" }}
            >
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-full bg-brand text-white">
                  <ShieldCheck className="size-5" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[15px] leading-[1.2] font-semibold text-ink-950">{s.heroTrustSubtitle}</span>
                  <span className="text-[14px] leading-[1.55] text-ink-500">Biometric entry · on-site staff</span>
                </div>
              </div>
              <span className="h-px bg-line" />
              <span className="flex items-center gap-2 text-[13px] font-medium text-ink-500">
                <Stars rating={rating ?? 5} />
                {rating ? `${rating.toFixed(1)} · Loved by residents` : "Loved by residents"}
              </span>
            </div>
          ) : null}
        </div>

        <div className="v2-rise hidden lg:block" style={{ ["--v2-delay" as string]: "480ms" }}>
          <BookingBar />
        </div>
        <div className="v2-rise lg:hidden" style={{ ["--v2-delay" as string]: "400ms" }}>
          <BookingBar compact />
        </div>
      </div>
      </HeroExit>
    </section>
  );
}
