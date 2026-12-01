"use client";

import Link from "next/link";
import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import { ArrowRight, Check, Loader2, Star } from "lucide-react";
import { cn } from "@/lib/utils";

/* ─────────────────────────── Pill button (Figma "V2 Button") ─────────────────────────── */

export type PillVariant = "primary" | "glass" | "dark" | "ivory" | "outline";

const PILL_BG: Record<PillVariant, string> = {
  primary: "bg-brand text-white hover:bg-brand-600 hover:shadow-[var(--shadow-glow-brand)]",
  glass: "v2-glass text-white hover:bg-white/15",
  dark: "bg-ink-950 text-white hover:bg-ink-800 hover:shadow-[0_12px_30px_-10px_rgba(7,9,12,0.6)]",
  ivory: "bg-white text-ink-950 hover:shadow-[0_12px_30px_-10px_rgba(7,9,12,0.35)]",
  outline: "bg-white text-ink-950 border border-line hover:border-ink-300",
};

const PILL_CIRCLE: Record<PillVariant, string> = {
  primary: "bg-ink-950 text-white",
  glass: "bg-white text-ink-950",
  dark: "bg-brand text-white",
  ivory: "bg-ink-950 text-white",
  outline: "bg-ink-950 text-white",
};

type PillBaseProps = {
  variant?: PillVariant;
  size?: "lg" | "md";
  block?: boolean;
  icon?: boolean;
  loading?: boolean;
  className?: string;
  children: ReactNode;
};

function pillClasses({ variant = "primary", size = "lg", block, icon = true, className }: PillBaseProps) {
  return cn(
    "v2-btn group/btn inline-flex shrink-0 items-center rounded-full font-semibold whitespace-nowrap transition-[background-color,box-shadow,border-color,transform] duration-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/25",
    size === "lg" ? "gap-4 text-[15px] leading-[1.2]" : "gap-3 text-[13px] font-medium leading-[1.25]",
    icon
      ? size === "lg"
        ? "py-1.5 pr-1.5 pl-[26px]"
        : "py-[5px] pr-[5px] pl-5"
      : size === "lg"
        ? "px-[26px] py-[17px]"
        : "px-5 py-[13px]",
    block && "w-full justify-between",
    PILL_BG[variant],
    className,
  );
}

function PillInner({ variant = "primary", size = "lg", icon = true, loading, children }: PillBaseProps) {
  return (
    <>
      <span>{children}</span>
      {icon ? (
        <span
          className={cn(
            "flex shrink-0 items-center justify-center rounded-full",
            size === "lg" ? "size-11" : "size-[34px]",
            PILL_CIRCLE[variant],
          )}
        >
          {loading ? (
            <Loader2 className={cn("animate-spin", size === "lg" ? "size-[18px]" : "size-[15px]")} />
          ) : (
            <ArrowRight className={cn("v2-btn-arrow", size === "lg" ? "size-[18px]" : "size-[15px]")} strokeWidth={2} />
          )}
        </span>
      ) : null}
    </>
  );
}

type PillLinkProps = PillBaseProps & { href: string; target?: string; rel?: string; onClick?: () => void };

export function PillLink({ href, target, rel, onClick, ...props }: PillLinkProps) {
  const external = /^(https?:|mailto:|tel:)/.test(href);
  if (external) {
    return (
      <a href={href} target={target} rel={rel ?? (target ? "noopener noreferrer" : undefined)} className={pillClasses(props)} onClick={onClick}>
        <PillInner {...props} />
      </a>
    );
  }
  return (
    <Link href={href} className={pillClasses(props)} onClick={onClick}>
      <PillInner {...props} />
    </Link>
  );
}

type PillButtonProps = PillBaseProps & Omit<ComponentPropsWithoutRef<"button">, "children" | "className">;

export const PillButton = forwardRef<HTMLButtonElement, PillButtonProps>(function PillButton(
  { variant, size, block, icon, loading, className, children, type = "button", ...rest },
  ref,
) {
  const base = { variant, size, block, icon, loading, className, children };
  return (
    <button ref={ref} type={type} className={pillClasses(base)} {...rest}>
      <PillInner {...base} />
    </button>
  );
});

/* ─────────────────────────── Eyebrow (Figma "V2 Eyebrow") ─────────────────────────── */

export function Eyebrow({
  number,
  children,
  light,
  className,
}: {
  number?: string;
  children: ReactNode;
  light?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3.5", className)}>
      <span className={cn("v2-eyebrow", light ? "text-brand-400" : "text-brand")}>{number ?? "—"}</span>
      <span className={cn("h-px w-8", light ? "bg-brand-400" : "bg-brand")} />
      <span className={cn("v2-eyebrow", light ? "text-white" : "text-ink-700")}>{children}</span>
    </div>
  );
}

/* ─────────────────────────── Chip (Figma "V2 Chip") ─────────────────────────── */

export function Chip({
  children,
  icon,
  tone = "white",
  className,
}: {
  children: ReactNode;
  icon?: ReactNode;
  tone?: "white" | "glass" | "blue" | "dark";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full py-[9px] text-[13px] font-medium leading-[1.25] whitespace-nowrap",
        icon ? "pr-4 pl-3.5" : "px-4",
        tone === "white" && "border border-line bg-white text-ink-700",
        tone === "glass" && "v2-glass text-white",
        tone === "blue" && "bg-brand-100 text-ink-950",
        tone === "dark" && "bg-ink-950 text-white",
        className,
      )}
    >
      {icon ? <span className="flex size-4 items-center justify-center [&>svg]:size-4">{icon}</span> : null}
      {children}
    </span>
  );
}

/* ─────────────────────────── Scroll reveal ─────────────────────────── */

export function Reveal({
  as,
  delay = 0,
  className,
  style,
  children,
  ...rest
}: {
  as?: ElementType;
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
} & Record<string, unknown>) {
  const Tag = (as ?? "div") as ElementType;
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(() => typeof window !== "undefined" && typeof IntersectionObserver === "undefined");

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      data-shown={shown ? "true" : "false"}
      className={cn("v2-reveal", className)}
      style={{ ...style, ["--v2-delay" as string]: `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* ─────────────────────────── Stars ─────────────────────────── */

export function Stars({ rating = 5, size = 14 }: { rating?: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-[3px]" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          style={{ width: size, height: size }}
          className={i < Math.round(rating) ? "fill-star text-star" : "fill-line text-line"}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
}

/* ─────────────────────────── Field (Figma "V2 Input") ─────────────────────────── */

export function FieldShell({
  label,
  icon,
  focused,
  invalid,
  className,
  children,
  htmlFor,
}: {
  label: string;
  icon?: ReactNode;
  focused?: boolean;
  invalid?: boolean;
  className?: string;
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "group/field flex min-h-[67px] cursor-text items-center gap-3.5 rounded-[18px] border bg-white px-[18px] py-3 transition-[border-color,box-shadow] duration-200",
        invalid
          ? "border-red-400 shadow-[0_0_0_4px_rgba(248,113,113,0.12)]"
          : focused
            ? "border-brand shadow-[0_0_0_4px_rgba(37,99,235,0.08)]"
            : "border-line hover:border-ink-300 focus-within:border-brand focus-within:shadow-[0_0_0_4px_rgba(37,99,235,0.08)]",
        className,
      )}
    >
      {icon ? <span className="flex size-5 shrink-0 items-center justify-center text-ink-700 [&>svg]:size-5">{icon}</span> : null}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="v2-eyebrow text-[11px] text-ink-500">{label}</span>
        {children}
      </span>
    </label>
  );
}

export const fieldInputClass =
  "w-full min-w-0 bg-transparent p-0 text-[15px] font-semibold leading-[1.35] text-ink-950 outline-none placeholder:font-medium placeholder:text-ink-300";

/* ─────────────────────────── Check list ─────────────────────────── */

export function CheckList({ items, className, large }: { items: ReactNode[]; className?: string; large?: boolean }) {
  return (
    <ul className={cn("flex flex-col", large ? "gap-6" : "gap-4", className)}>
      {items.map((item, i) => (
        <li key={i} className={cn("flex items-start gap-3 text-ink-800", large ? "text-[17px] leading-[1.5]" : "text-[16px] leading-[1.5]")}>
          <Check className="mt-0.5 size-[18px] shrink-0 text-brand" strokeWidth={2.2} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/* ─────────────────────────── Two-tone headline helper ─────────────────────────── */

/** "Plain text <accent>." Big display headline where the accent is larger & blue (Figma pattern). */
export function Headline({
  as: Tag = "h2",
  before,
  accent,
  after,
  size = "xl",
  light,
  className,
  breakBeforeAccent,
}: {
  as?: "h1" | "h2" | "h3";
  before?: ReactNode;
  accent?: ReactNode;
  after?: ReactNode;
  size?: "hero" | "xl" | "l";
  light?: boolean;
  className?: string;
  breakBeforeAccent?: boolean;
}) {
  const base =
    size === "hero"
      ? "text-[44px] leading-[1.02] tracking-[-1.5px] sm:text-[64px] lg:text-[84px] lg:tracking-[-2px]"
      : size === "xl"
        ? "text-[34px] leading-[1.06] tracking-[-1px] sm:text-[48px] lg:text-[64px] lg:tracking-[-1.5px]"
        : "text-[30px] leading-[1.12] tracking-[-0.6px] sm:text-[40px] lg:text-[48px] lg:tracking-[-1px]";
  const accentCls =
    size === "hero"
      ? "text-[1.18em] tracking-[-0.03em] leading-[0.94]"
      : size === "xl"
        ? "text-[1.0em] lg:text-[1.44em] leading-[0.98] tracking-[-0.02em]"
        : "text-[1.0em] lg:text-[1.42em] leading-[1.02] tracking-[-0.02em]";
  return (
    <Tag className={cn("font-display font-semibold", light ? "text-white" : "text-ink-950", base, className)}>
      {before}
      {accent ? (
        <>
          {breakBeforeAccent ? <br /> : before ? " " : null}
          <span className={cn(accentCls, light ? "text-brand-400" : "text-brand")}>{accent}</span>
        </>
      ) : null}
      {after}
    </Tag>
  );
}
