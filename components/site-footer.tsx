"use client";

import { WhatsAppIcon } from "@/components/whatsapp-link";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight, Check, Clock, Facebook, Instagram, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { useSiteSettings } from "@/components/site-settings-provider";
import { BrandLogo } from "@/components/site-header";
import { PillLink } from "@/components/v2/ui";
import { buildSocialLinks } from "@/lib/social-links";
import { subscribeNewsletter } from "@/lib/newsletter-api";
import { formatPhoneForDisplay } from "@/lib/property-contact";

const EXPLORE = [
  { href: "/", label: "Home" },
  { href: "/rooms", label: "Rooms" },
  { href: "/facilities", label: "Facilities" },
  { href: "/booking-rules", label: "Booking Rules" },
  { href: "/faq", label: "FAQ" },
];
const COMPANY = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
];

const linkCls = "text-[16px] leading-[1.65] text-ink-800 transition-colors hover:text-brand";

function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      toast.error("Enter a valid email address.");
      return;
    }
    setState("sending");
    try {
      const msg = await subscribeNewsletter(email);
      toast.success(msg);
      setState("done");
      setEmail("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not subscribe");
      setState("idle");
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex w-full items-center gap-2 rounded-full border border-line bg-white py-1.5 pr-1.5 pl-5 transition-[border-color,box-shadow] focus-within:border-brand focus-within:shadow-[0_0_0_4px_rgba(37,99,235,0.08)]"
    >
      <label htmlFor="footer-email" className="sr-only">
        Your email
      </label>
      <input
        id="footer-email"
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (state === "done") setState("idle");
        }}
        placeholder="Your email"
        className="min-w-0 flex-1 bg-transparent text-[16px] leading-[1.65] text-ink-950 outline-none placeholder:text-ink-500"
        autoComplete="email"
      />
      <button
        type="submit"
        disabled={state === "sending"}
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-white transition-[background-color,transform] hover:bg-brand-600 active:scale-95 disabled:opacity-70"
        aria-label="Subscribe"
      >
        {state === "sending" ? (
          <Loader2 className="size-[18px] animate-spin" />
        ) : state === "done" ? (
          <Check className="size-[18px]" />
        ) : (
          <ArrowRight className="size-[18px]" />
        )}
      </button>
    </form>
  );
}

export function SiteFooter() {
  const s = useSiteSettings();
  const addressLine = s.fullAddress || [s.address, s.city, s.country].filter(Boolean).join(", ");
  const social = buildSocialLinks(s);
  const insta = social.find((l) => l.platform === "instagram");
  const fb = social.find((l) => l.platform === "facebook");
  const phoneDisplay = s.phone ? formatPhoneForDisplay(s.phone) : "";

  const socialBtn =
    "flex size-[42px] items-center justify-center rounded-full border border-line text-ink-950 transition-colors hover:border-brand hover:text-brand";

  return (
    <footer className="v2 relative overflow-hidden bg-cloud">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-5 pt-20 pb-10 lg:gap-[72px] lg:px-16 lg:pt-28 lg:pb-14">
        {/* CTA row */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="font-display font-semibold tracking-[-1px]">
            <span className="block text-[34px] leading-[1.1] text-ink-950 lg:text-[48px]">
              {s.homeCtaTitleLine1 || "Your seat is waiting."}
            </span>
            <span className="block text-[38px] leading-[1.04] tracking-[-1.5px] text-brand lg:text-[54px]">
              {s.homeCtaTitleLine2 || "Book in 60 seconds."}
            </span>
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <PillLink href="/booking">Book a seat</PillLink>
            {s.whatsapp_url ? (
              <PillLink href={s.whatsapp_url} target="_blank" variant="outline" icon={false}>
                WhatsApp
              </PillLink>
            ) : null}
          </div>
        </div>

        <div className="h-px w-full bg-line" />

        {/* Grid */}
        <div className="grid gap-12 lg:grid-cols-[420px_1fr] lg:gap-14">
          <div className="flex flex-col gap-5">
            <Link href="/" aria-label="Home" className="w-fit">
              <BrandLogo />
            </Link>
            <p className="max-w-[420px] text-[16px] leading-[1.65] text-ink-500">
              Find us on socials — room drops, community events and resident stories.
            </p>
            <Newsletter />
            <div className="flex gap-2.5">
              {s.whatsapp_url ? (
                <a href={s.whatsapp_url} target="_blank" rel="noopener noreferrer" className={socialBtn} aria-label="WhatsApp">
                  <WhatsAppIcon className="size-[18px]" />
                </a>
              ) : null}
              {insta ? (
                <a href={insta.href} target="_blank" rel="noopener noreferrer" className={socialBtn} aria-label="Instagram">
                  <Instagram className="size-[18px]" />
                </a>
              ) : null}
              {fb ? (
                <a href={fb.href} target="_blank" rel="noopener noreferrer" className={socialBtn} aria-label="Facebook">
                  <Facebook className="size-[18px]" />
                </a>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:gap-12">
            <div className="flex flex-col gap-3.5">
              <span className="v2-eyebrow text-brand">Explore</span>
              {EXPLORE.map((l) => (
                <Link key={l.href} href={l.href} className={linkCls}>
                  {l.label}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-3.5">
              <span className="v2-eyebrow text-brand">Company</span>
              {COMPANY.map((l) => (
                <Link key={l.href} href={l.href} className={linkCls}>
                  {l.label}
                </Link>
              ))}
            </div>
            <div className="col-span-2 flex flex-col gap-3.5 sm:col-span-1">
              <span className="v2-eyebrow text-brand">Contact</span>
              {s.phone ? (
                <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className={`${linkCls} flex items-center gap-2.5`}>
                  <Phone className="size-4 shrink-0 text-brand" /> {phoneDisplay}
                </a>
              ) : null}
              {s.email ? (
                <a href={`mailto:${s.email}`} className={`${linkCls} flex items-center gap-2.5 break-all`}>
                  <Mail className="size-4 shrink-0 text-brand" /> {s.email}
                </a>
              ) : null}
              {addressLine ? (
                <span className={`${linkCls} flex items-center gap-2.5 hover:text-ink-800`}>
                  <MapPin className="size-4 shrink-0 text-brand" /> {addressLine}
                </span>
              ) : null}
              {s.officeHours ? (
                <span className={`${linkCls} flex items-center gap-2.5 hover:text-ink-800`}>
                  <Clock className="size-4 shrink-0 text-brand" /> {s.officeHours}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-line pt-6 text-[14px] leading-[1.55] text-ink-500 sm:flex-row sm:justify-between">
          <span>
            © {new Date().getFullYear()} {s.hotelName}. All rights reserved.
          </span>
          <span className="flex gap-6">
            <Link href="/privacy" className="hover:text-ink-950">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-ink-950">
              Terms
            </Link>
            <Link href="/booking-rules" className="hover:text-ink-950">
              Booking Rules
            </Link>
          </span>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/v2/giant-wordmark.svg" alt="" aria-hidden width={1312} height={350} className="pointer-events-none h-auto w-full select-none" />
      </div>
    </footer>
  );
}
