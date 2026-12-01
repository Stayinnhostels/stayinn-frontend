"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { BrandLogo } from "@/components/site-header";
import { Eyebrow } from "@/components/v2/ui";
import { resolveHeroImageSrc } from "@/lib/homepage-hero";

interface AuthLayoutProps {
  title: string;
  /** Blue, larger last word(s) of the title (Figma "Welcome back."). */
  accent?: string;
  eyebrow?: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/** Figma V2 "Sign in": photo with quote on the left, form on the right. Used by every auth screen. */
export function AuthLayout({ title, accent, eyebrow = "Resident portal", subtitle, children, footer }: AuthLayoutProps) {
  const { tagline, heroImageUrl } = useSiteSettings();
  const t = (tagline || "Live your journey, stay with us").trim();
  const cut = t.indexOf(",");
  const quoteA = cut > 0 ? `${t.slice(0, cut + 1)} ` : `${t} `;
  const quoteB = cut > 0 ? `${t.slice(cut + 1).trim()}${/[.!?]$/.test(t) ? "" : "."}` : "";

  return (
    <div className="v2 grid min-h-screen bg-white lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-ink-950 lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={resolveHeroImageSrc(heroImageUrl)} alt="" aria-hidden className="v2-hero-img absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/45" />
        <Link href="/" className="absolute top-12 left-12" aria-label="Home">
          <BrandLogo reversed />
        </Link>
        <div className="v2-glass v2-rise absolute right-12 bottom-12 left-12 rounded-[28px] p-7 xl:right-[48px]" style={{ ["--v2-delay" as string]: "200ms" }}>
          <p className="font-display text-[34px] leading-[1.15] font-semibold tracking-[-0.8px] text-white xl:text-[40px]">
            “{quoteA}
            <span className="text-brand-400">{quoteB}”</span>
          </p>
          <p className="mt-6 text-[16px] text-white/85">Manage bookings, payments and requests in one place.</p>
        </div>
      </aside>

      <main className="flex flex-col px-5 py-6 sm:px-10 lg:px-[120px] lg:py-12">
        <Link href="/" className="lg:hidden" aria-label="Home">
          <BrandLogo />
        </Link>
        <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center py-10">
          <div className="v2-rise">
            <Eyebrow>{eyebrow}</Eyebrow>
          </div>
          <h1 className="v2-rise font-display mt-7 text-[40px] leading-[1.05] font-semibold tracking-[-1.2px] text-ink-950 sm:text-[48px]" style={{ ["--v2-delay" as string]: "60ms" }}>
            {title}
            {accent ? (
              <>
                {" "}
                <span className="text-[1.3em] leading-[0.95] tracking-[-2px] text-brand">{accent}</span>
              </>
            ) : null}
          </h1>
          {subtitle ? (
            <p className="v2-rise mt-4 text-[17px] leading-[1.6] text-ink-500" style={{ ["--v2-delay" as string]: "120ms" }}>
              {subtitle}
            </p>
          ) : null}
          <div className="v2-rise mt-8" style={{ ["--v2-delay" as string]: "180ms" }}>
            {children}
          </div>
          {footer ? (
            <div className="v2-rise mt-7 text-[14px] text-ink-500" style={{ ["--v2-delay" as string]: "240ms" }}>
              {footer}
            </div>
          ) : null}
        </div>
        <p className="text-center text-[13px] text-ink-500 lg:text-left">
          <Link href="/" className="font-medium transition-colors hover:text-ink-950">
            ← Back to home
          </Link>
        </p>
      </main>
    </div>
  );
}
