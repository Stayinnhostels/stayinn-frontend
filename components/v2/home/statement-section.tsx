"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { Building2, Smile, Sparkles, Star, type LucideIcon } from "lucide-react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { Eyebrow, Reveal } from "@/components/v2/ui";
import { cn } from "@/lib/utils";

/* ─────────── Scroll progress (0 → 1 while the block passes through the viewport) ─────────── */

function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setP(1);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Starts filling when the text enters the lower part of the screen, done by the time it reaches ~35%.
      const start = vh * 0.9;
      const end = vh * 0.35;
      const v = (start - r.top) / (start - end + r.height * 0.6);
      setP(Math.max(0, Math.min(1, v)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return { ref, p };
}

/* ─────────── Count-up number that keeps the admin's formatting ("2,500+", "4.8", "24/7") ─────────── */

function CountUp({ value, run }: { value: string; run: boolean }) {
  const m = value.match(/^(\D*)([\d,]*\.?\d+)(.*)$/);
  const [shown, setShown] = useState(m ? `${m[1]}0${m[3]}` : value);
  useEffect(() => {
    if (!m || !run) return;
    const raw = m[2];
    const target = Number(raw.replace(/,/g, ""));
    const decimals = raw.includes(".") ? raw.split(".")[1].length : 0;
    const commas = raw.includes(",");
    // "24/7" style values aren't counts — show them as typed.
    if (!Number.isFinite(target) || /\d\/\d/.test(value)) {
      setShown(value);
      return;
    }
    const t0 = performance.now();
    const dur = 1400;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 4);
      const n = target * eased;
      const txt = decimals ? n.toFixed(decimals) : Math.round(n).toLocaleString(commas ? "en-US" : undefined, { useGrouping: commas });
      setShown(`${m[1]}${txt}${m[3]}`);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, value]);
  if (!m) return <>{value}</>;
  // The animated number starts at 0, so search engines and screen readers get the real value
  // from a hidden copy instead of reading "0+".
  return (
    <>
      <span aria-hidden="true">{shown}</span>
      <span className="sr-only">{value}</span>
    </>
  );
}

/* ─────────── Statement copy ─────────── */

type Token = { text: string; accent?: boolean } | { img: string; alt: string };

const COPY: Token[] = [
  { text: "Affordable, secure and" },
  { text: "spotless", accent: true },
  { img: "/v2/why-photo.png", alt: "A spotless private room" },
  { text: "living for students and young professionals — so you can focus on" },
  { text: "the journey,", accent: true },
  { img: "/v2/tile-rooftop.png", alt: "Rooftop terrace at sunset" },
  { text: "not the logistics." },
];

function StatementCopy() {
  const { ref, p } = useScrollProgress<HTMLParagraphElement>();
  type Word = { w: string; accent: boolean } | { img: string; alt: string };
  const words: Word[] = COPY.flatMap((t): Word[] => ("text" in t ? t.text.split(" ").map((w) => ({ w, accent: !!t.accent })) : [t]));
  const total = words.length;

  return (
    <p
      ref={ref}
      className="font-display text-[30px] leading-[1.2] font-semibold tracking-[-1px] sm:text-[40px] lg:text-[56px] lg:leading-[1.14] lg:tracking-[-1.5px]"
      aria-label="Affordable, secure and spotless living for students and young professionals — so you can focus on the journey, not the logistics."
    >
      {words.map((item, i) => {
        // Each word lights up over a short window as the scroll progress passes it.
        const local = Math.max(0, Math.min(1, p * (total + 4) - i));
        if ("img" in item) {
          return (
            <Fragment key={i}>
              <span
                aria-hidden
                className="relative mx-[0.12em] inline-block h-[0.82em] overflow-hidden rounded-full align-[-0.08em] shadow-[0_10px_24px_-12px_rgba(8,10,13,0.45)] transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: `${0.6 + local * 1.3}em` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.img} alt="" className="absolute inset-0 size-full object-cover" style={{ transform: `scale(${1.25 - local * 0.25})` }} />
              </span>{" "}
            </Fragment>
          );
        }
        return (
          <Fragment key={i}>
            <span
              aria-hidden
              className={cn("transition-colors duration-300", item.accent && "relative")}
              style={{
                color: item.accent
                  ? `rgba(37, 99, 235, ${0.18 + local * 0.82})`
                  : `rgba(7, 9, 12, ${0.14 + local * 0.86})`,
              }}
            >
              {item.w}
              {item.accent ? (
                <span
                  className="absolute right-0 -bottom-[0.06em] left-0 h-[0.08em] origin-left rounded-full bg-brand-100"
                  style={{ transform: `scaleX(${local})` }}
                />
              ) : null}
            </span>{" "}
          </Fragment>
        );
      })}
    </p>
  );
}

/* ─────────── Stat cards ─────────── */

const STAT_STYLE: { tone: string; icon: LucideIcon; iconTone: string }[] = [
  { tone: "bg-sky", icon: Smile, iconTone: "text-brand" },
  { tone: "bg-mint", icon: Building2, iconTone: "text-wa" },
  { tone: "bg-sun", icon: Star, iconTone: "text-star" },
  { tone: "bg-peach", icon: Sparkles, iconTone: "text-[#d9643a]" },
];

function StatCard({ value, label, index, run }: { value: string; label: string; index: number; run: boolean }) {
  const st = STAT_STYLE[index % STAT_STYLE.length];
  const Icon = st.icon;
  return (
    <Reveal
      delay={index * 110}
      className={cn(
        "group relative flex min-h-[176px] flex-col justify-between overflow-hidden rounded-[24px] p-5 transition-[transform,box-shadow] duration-500 hover:-translate-y-1.5 hover:shadow-[var(--shadow-elevate)] lg:min-h-[230px] lg:rounded-[28px] lg:p-7",
        st.tone,
      )}
    >
      <span className="pointer-events-none absolute -top-10 -right-10 size-32 rounded-full bg-white/50 transition-transform duration-700 group-hover:scale-125" />
      <span className="relative flex size-11 items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-500 group-hover:rotate-[-8deg] lg:size-12">
        <Icon className={cn("size-5", st.iconTone, index === 2 && "fill-star")} strokeWidth={1.8} />
      </span>
      <div className="relative">
        <p className="font-display text-[40px] leading-none font-semibold tracking-[-1.5px] text-ink-950 tabular-nums lg:text-[60px] lg:tracking-[-2px]">
          <CountUp value={value} run={run} />
        </p>
        <p className="mt-2 text-[13px] font-medium text-ink-500 lg:text-[15px]">{label}</p>
      </div>
    </Reveal>
  );
}

/** "/5" style labels are really a suffix of the value (e.g. rating "4.8" + "/5"). */
function normalizeStat(v: string, l: string): { v: string; l: string } {
  const label = l.trim();
  if (/^\/\s*\d+$/.test(label)) return { v: `${v.trim()}${label.replace(/\s/g, "")}`, l: "Average rating" };
  return { v: v.trim(), l: label };
}

/** Landing-page stat cards (count-up, tinted tiles). Shared with the About page. */
export function StatCards({ stats, className }: { stats: { v: string; l: string }[]; className?: string }) {
  const statsRef = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    const el = statsRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting)) {
          setRun(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!stats.length) return null;
  return (
    <div ref={statsRef} className={cn("grid grid-cols-2 gap-3 lg:gap-5", stats.length >= 4 ? "lg:grid-cols-4" : stats.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2", className)}>
      {stats.map((st, i) => (
        <StatCard key={`${st.l}-${i}`} value={st.v} label={st.l} index={i} run={run} />
      ))}
    </div>
  );
}

export function StatementSection({ facilitiesCount }: { facilitiesCount: number }) {
  const s = useSiteSettings();
  const stats = [
    s.heroShowStats && s.heroStat1Value ? normalizeStat(s.heroStat1Value, s.heroStat1Label) : null,
    s.heroShowStats && s.heroStat2Value ? normalizeStat(s.heroStat2Value, s.heroStat2Label) : null,
    s.heroShowStats && s.heroStat3Value ? normalizeStat(s.heroStat3Value, s.heroStat3Label) : null,
    facilitiesCount > 0 ? { v: String(facilitiesCount), l: "Facilities included" } : null,
  ].filter(Boolean) as { v: string; l: string }[];

  return (
    <section className="relative overflow-hidden bg-white">
      {/* soft brand glow behind the statement */}
      <div aria-hidden className="pointer-events-none absolute top-24 -right-40 size-[520px] rounded-full bg-brand-100/60 blur-[120px]" />
      <div className="relative mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-5 pt-14 pb-12 lg:gap-16 lg:px-16 lg:pt-20 lg:pb-16">
        <Reveal className="flex items-center justify-between gap-6">
          <Eyebrow number="01">The Stay Inn way</Eyebrow>
          <span className="hidden items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[13px] font-medium text-ink-700 lg:inline-flex">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            Now booking in {s.address || s.city || "Lahore"}
          </span>
        </Reveal>

        <StatementCopy />

        <StatCards stats={stats} />
      </div>
    </section>
  );
}

