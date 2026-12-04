"use client";

import { useId, useState, type ReactNode } from "react";
import { Plus, Sparkles } from "lucide-react";
import { Eyebrow, PillLink, Reveal } from "@/components/v2/ui";
import { Parallax, ZoomIn } from "@/components/v2/motion3d";
import { cn } from "@/lib/utils";

/* ─────────────────────────── FAQ item (Figma "V2 FAQ Item") ─────────────────────────── */

export function FaqItem({
  number,
  question,
  answer,
  open,
  onToggle,
  size = "lg",
}: {
  number: string;
  question: string;
  answer: ReactNode;
  open: boolean;
  onToggle: () => void;
  size?: "lg" | "sm";
}) {
  const id = useId();
  return (
    <div className="border-t border-line">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={id}
        className={cn("group flex w-full items-center gap-4 text-left sm:gap-7", size === "lg" ? "py-7" : "py-6")}
      >
        <span className="v2-eyebrow w-5 shrink-0 text-brand">{number}</span>
        <span
          className={cn(
            "min-w-0 flex-1 font-semibold tracking-[-0.3px] text-ink-950 transition-colors group-hover:text-brand",
            size === "lg" ? "text-[19px] leading-[1.3] sm:text-[22px]" : "text-[18px] leading-[1.3] sm:text-[20px]",
          )}
        >
          {question}
        </span>
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color,transform] duration-300",
            open ? "rotate-45 border-ink-950 bg-ink-950 text-brand-400" : "border-line bg-white text-ink-950 group-hover:border-ink-300",
          )}
        >
          <Plus className="size-[18px]" />
        </span>
      </button>
      <div id={id} className="v2-collapse" data-open={open ? "true" : "false"}>
        <div>
          <div className="pr-4 pb-7 pl-9 text-[16px] leading-[1.65] text-ink-500 sm:pr-[72px] sm:pl-[52px]">{answer}</div>
        </div>
      </div>
    </div>
  );
}

export function FaqList({
  items,
  startIndex = 0,
  defaultOpen = 0,
  size,
}: {
  items: { q: string; a: string }[];
  startIndex?: number;
  defaultOpen?: number | null;
  size?: "lg" | "sm";
}) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  return (
    <div className="flex flex-col">
      {items.map((f, i) => (
        <FaqItem
          key={`${f.q}-${i}`}
          number={String(startIndex + i + 1).padStart(2, "0")}
          question={f.q}
          answer={<p className="whitespace-pre-line">{f.a}</p>}
          open={open === i}
          onToggle={() => setOpen((o) => (o === i ? null : i))}
          size={size}
        />
      ))}
    </div>
  );
}

/* ─────────────────────────── CTA band (photo, centered) ─────────────────────────── */

export function CtaBand({
  chip,
  before,
  accent,
  primary = { label: "Book your seat", href: "/booking" },
  secondary = { label: "Schedule a visit", href: "/contact" },
  image = "/v2/cta-band.png",
  className,
}: {
  chip?: string;
  before: string;
  accent: string;
  primary?: { label: string; href: string } | null;
  secondary?: { label: string; href: string } | null;
  image?: string;
  className?: string;
}) {
  return (
    <section className={cn("bg-white px-5 pb-20 lg:px-16 lg:pb-[140px]", className)}>
      <ZoomIn className="relative mx-auto flex h-[460px] max-w-[1312px] flex-col items-center justify-center gap-7 overflow-hidden rounded-[28px] px-6 text-center lg:h-[560px] lg:rounded-[36px] lg:px-16">
        <div className="absolute inset-0 overflow-hidden">
          <Parallax speed={0.12} scale={1.18}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt="" aria-hidden className="absolute inset-0 size-full object-cover" />
          </Parallax>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[rgba(8,9,12,0.28)]" />
        {chip ? (
          <span className="v2-glass relative rounded-full px-4 py-[9px] text-[13px] leading-[1.25] font-medium whitespace-pre text-white">{chip}</span>
        ) : null}
        <h2 className="font-display relative font-semibold tracking-[-1.5px] text-white">
          <span className="text-[36px] leading-[1.04] sm:text-[48px] lg:text-[64px]">{before} </span>
          <span className="text-[40px] leading-[0.98] tracking-[-2px] text-brand-400 sm:text-[60px] lg:text-[92px]">{accent}</span>
        </h2>
        <div className="relative flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
          {primary ? (
            <PillLink href={primary.href} className="sm:w-auto" block>
              {primary.label}
            </PillLink>
          ) : null}
          {secondary ? (
            <PillLink href={secondary.href} variant="ivory" className="sm:w-auto" block>
              {secondary.label}
            </PillLink>
          ) : null}
        </div>
      </ZoomIn>
    </section>
  );
}

/* ─────────────────────────── Photo page hero (inner pages) ─────────────────────────── */

export function PhotoHero({
  image,
  eyebrow,
  before,
  accent,
  intro,
  height = "md",
  center,
  children,
  overlay = "left",
  seoSuffix,
}: {
  image: string;
  eyebrow: string;
  before: ReactNode;
  accent?: ReactNode;
  intro?: ReactNode;
  height?: "sm" | "md" | "lg";
  center?: boolean;
  children?: ReactNode;
  overlay?: "left" | "full";
  /** Read by search engines / screen readers after the visible headline, e.g. "— hostel facilities in Lahore". */
  seoSuffix?: string;
}) {
  return (
    <section
      className={cn(
        "relative flex overflow-hidden bg-ink-950",
        height === "sm" ? "min-h-[560px] lg:h-[600px]" : height === "md" ? "min-h-[600px] lg:h-[640px]" : "min-h-[640px] lg:h-[760px]",
        center ? "items-center justify-center" : "items-end",
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" aria-hidden className="v2-hero-img absolute inset-0 size-full object-cover" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            overlay === "full"
              ? "linear-gradient(180deg, rgba(8,9,12,0.45) 0%, rgba(8,9,12,0.55) 100%)"
              : "linear-gradient(90deg, rgba(13,20,31,0.6) 0%, rgba(13,20,31,0) 65%), linear-gradient(180deg, rgba(8,9,12,0.25) 0%, rgba(8,9,12,0.55) 100%)",
        }}
      />
      <div
        className={cn(
          "relative mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-5 pt-32 pb-16 lg:px-16 lg:pb-[88px]",
          center && "items-center pb-16 text-center lg:pb-16",
        )}
      >
        <div className="v2-rise">
          <Eyebrow light>{eyebrow}</Eyebrow>
        </div>
        <h1
          className="v2-rise font-display max-w-[1000px] text-[44px] leading-[1.02] font-semibold tracking-[-1.5px] text-white sm:text-[60px] lg:text-[72px] lg:tracking-[-2px]"
          style={{ ["--v2-delay" as string]: "80ms" }}
        >
          {before}
          {accent ? (
            <>
              {" "}
              <span className="text-[1.15em] leading-[0.94] tracking-[-0.03em] text-brand-400">{accent}</span>
            </>
          ) : null}
          {seoSuffix ? <span className="sr-only"> {seoSuffix}</span> : null}
        </h1>
        {intro ? (
          <p
            className="v2-rise max-w-[560px] text-[16px] leading-[1.65] text-neutral-200 sm:text-[18px]"
            style={{ ["--v2-delay" as string]: "160ms", color: "#e5e9f0" }}
          >
            {intro}
          </p>
        ) : null}
        {children ? (
          <div className="v2-rise w-full" style={{ ["--v2-delay" as string]: "240ms" }}>
            {children}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ─────────────────────────── Marquee ─────────────────────────── */

export function Marquee({ items }: { items: string[] }) {
  const loop = [...items, ...items];
  return (
    <div className="v2-marquee overflow-hidden bg-brand py-[18px] lg:py-7" aria-label={items.join(", ")}>
      <div className="v2-marquee-track flex w-max items-center gap-5 lg:gap-9">
        {loop.map((t, i) => (
          <span key={i} className="flex items-center gap-5 lg:gap-9" aria-hidden={i >= items.length}>
            <span className="font-display text-[20px] leading-[1.12] font-semibold tracking-[-0.5px] whitespace-nowrap text-white lg:text-[34px]">
              {t}
            </span>
            <Sparkles className="size-3.5 text-star lg:size-5" strokeWidth={1.8} />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────── Section header (eyebrow + headline + side copy) ─────────────────────────── */

export function SectionHeader({
  number,
  eyebrow,
  title,
  aside,
  action,
  className,
}: {
  number?: string;
  eyebrow: string;
  title: ReactNode;
  aside?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between", className)}>
      <Reveal className="flex max-w-[760px] flex-col gap-6">
        <Eyebrow number={number}>{eyebrow}</Eyebrow>
        {title}
      </Reveal>
      {aside ? (
        <Reveal delay={120} className="max-w-[420px] text-[16px] leading-[1.65] text-ink-500 lg:text-[18px]">
          {aside}
        </Reveal>
      ) : null}
      {action ? <Reveal delay={120}>{action}</Reveal> : null}
    </div>
  );
}

/** Two-line display headline: line 1 ink, line 2 big blue (Figma 64 / 92 pattern). */
export function StackedTitle({
  line1,
  line2,
  inline,
  as: Tag = "h2",
  className,
}: {
  line1: ReactNode;
  line2: ReactNode;
  inline?: boolean;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <Tag className={cn("font-display font-semibold tracking-[-1.5px] text-ink-950", className)}>
      <span className={cn("text-[34px] leading-[1.04] sm:text-[48px] lg:text-[64px]", inline ? "" : "block")}>
        {line1}
        {inline ? " " : null}
      </span>
      <span className={cn("text-[36px] leading-[0.98] tracking-[-2px] text-brand sm:text-[60px] lg:text-[92px]", inline ? "" : "block")}>
        {line2}
      </span>
    </Tag>
  );
}
