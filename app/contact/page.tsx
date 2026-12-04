"use client";

import { WhatsAppIcon } from "@/components/whatsapp-link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, ArrowUpRight, Check, Clock, Copy, Facebook, Instagram, Mail, MapPin, Phone, ShieldCheck, Siren, Users, type LucideIcon } from "lucide-react";
import { useState, type ComponentType } from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useSiteSettings } from "@/components/site-settings-provider";
import { PhotoHero } from "@/components/v2/sections";
import { Eyebrow, FieldShell, PillButton, PillLink, Reveal, fieldInputClass } from "@/components/v2/ui";
import { submitContactMessage } from "@/lib/contact-api";
import { formatPhoneForDisplay } from "@/lib/property-contact";
import { resolveMapEmbedSrc, resolveMapOpenUrl } from "@/lib/map-embed";
import { buildSocialLinks } from "@/lib/social-links";
import { cn } from "@/lib/utils";

const contactSchema = z.object({
  guest_name: z.string().trim().min(1, "Enter your full name").max(120, "Name must be 120 characters or less"),
  guest_email: z
    .string()
    .trim()
    .min(1, "Enter your email")
    .email("Enter a valid email address")
    .max(200, "Email must be 200 characters or less"),
  guest_phone: z
    .string()
    .trim()
    .max(30, "Phone must be 30 characters or less")
    .refine((value) => !value || /^[\d\s+\-().]+$/.test(value), {
      message: "Enter a valid phone number",
    }),
  message: z
    .string()
    .trim()
    .min(5, "Message must be at least 5 characters")
    .max(2000, "Message must be 2000 characters or less"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

type IconType = LucideIcon | ComponentType<{ className?: string; strokeWidth?: number }>;

/** Compact contact tile: whole card is the link; optional copy button sits above it. */
function ChannelTile({
  href,
  icon: Icon,
  title,
  value,
  note,
  tone,
  copy,
  delay,
}: {
  href: string;
  icon: IconType;
  title: string;
  value: string;
  note?: string;
  tone: string;
  copy?: string;
  delay: number;
}) {
  const external = href.startsWith("http");
  const [copied, setCopied] = useState(false);
  return (
    <Reveal delay={delay} className="group relative flex min-w-0 flex-col gap-4 rounded-[24px] border border-line bg-white p-5 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-[var(--shadow-elevate)]">
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        aria-label={`${title}: ${value}`}
        className="absolute inset-0 z-0 rounded-[24px] focus-visible:outline-2 focus-visible:outline-brand"
      />
      <div className="pointer-events-none flex items-center justify-between">
        <span className={cn("flex size-11 items-center justify-center rounded-[14px] transition-transform duration-300 group-hover:-rotate-6", tone)}>
          <Icon className="size-5" strokeWidth={1.8} />
        </span>
        <ArrowUpRight className="size-5 text-ink-300 transition-[transform,color] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
      </div>
      <div className="pointer-events-none min-w-0">
        <p className="v2-eyebrow text-[11px] text-ink-500">{title}</p>
        <p className="mt-1.5 truncate text-[16px] font-semibold text-ink-950">{value}</p>
        {note ? <p className="mt-0.5 truncate text-[13px] text-ink-500">{note}</p> : null}
      </div>
      {copy ? (
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(copy);
              setCopied(true);
              setTimeout(() => setCopied(false), 1600);
            } catch {
              toast.error("Could not copy");
            }
          }}
          className="relative z-10 inline-flex w-fit items-center gap-1.5 rounded-full bg-cloud px-3 py-1.5 text-[12px] font-semibold text-ink-700 transition-colors hover:bg-ink-950 hover:text-white"
        >
          {copied ? <Check className="size-3.5" strokeWidth={2.6} /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      ) : null}
    </Reveal>
  );
}

const TOPICS = ["Room enquiry", "Pricing", "Book a visit", "Something else"] as const;

export default function ContactPage() {
  const s = useSiteSettings();
  const phoneDisplay = s.phone ? formatPhoneForDisplay(s.phone) : "";
  const addressLine = s.fullAddress || [s.address, s.city, s.country].filter(Boolean).join(", ");
  const mapOpen = addressLine ? resolveMapOpenUrl(s.mapUrl, `${s.hotelName}, ${addressLine}`) : null;
  const mapEmbed = resolveMapEmbedSrc(s.mapUrl, `${s.hotelName}, ${addressLine}`);
  const social = buildSocialLinks(s);
  const insta = social.find((l) => l.platform === "instagram");
  const fb = social.find((l) => l.platform === "facebook");
  const handle = (url: string) => {
    try {
      return `@${new URL(url).pathname.replace(/\//g, "") || s.hotelName}`;
    } catch {
      return url;
    }
  };

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { guest_name: "", guest_email: "", guest_phone: "", message: "" },
  });

  const messageValue = watch("message") ?? "";
  const [topic, setTopic] = useState<(typeof TOPICS)[number] | null>(null);
  const [sent, setSent] = useState<string | boolean>(false);

  async function onSubmit(values: ContactFormValues) {
    try {
      await submitContactMessage({
        guest_name: values.guest_name,
        guest_email: values.guest_email,
        guest_phone: values.guest_phone?.trim() || undefined,
        // Topic chip is prepended so staff see it in the existing inbox (no API change).
        message: (topic ? `[${topic}] ${values.message}` : values.message).slice(0, 2000),
      });
      toast.success("Message sent! We'll get back to you soon.");
      setSent(values.guest_name.split(" ")[0] || true);
      setTopic(null);
      reset();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send message");
    }
  }

  const err = (m?: string) => (m ? <p className="mt-1.5 text-[13px] font-medium text-red-600">{m}</p> : null);

  return (
    <div className="v2 min-h-screen bg-white">
      <SiteHeader />
      <main>
        <PhotoHero
        seoSuffix="— contact Stay Inn Hostels, Lahore"
          image="/v2/tile-rooftop.png"
          eyebrow="Contact"
          height="sm"
          before="Let’s"
          accent="talk."
          intro="Questions about rooms, pricing or stays? Our team typically replies within a few hours."
        />

        <section className="relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute -top-24 -left-40 size-[520px] rounded-full bg-brand-100/50 blur-[120px]" />
          <div aria-hidden className="pointer-events-none absolute right-[-120px] bottom-0 size-[420px] rounded-full bg-sun/70 blur-[120px]" />
          <div className="relative mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-10 px-5 py-16 lg:grid-cols-[minmax(0,500px)_minmax(0,1fr)] lg:gap-12 lg:px-16 lg:py-[120px]">
            {/* ── Left: ways to reach us ── */}
            <div className="flex min-w-0 flex-col gap-6">
              <Reveal className="flex flex-col gap-4">
                <Eyebrow number="01">Get in touch</Eyebrow>
                <h2 className="font-display text-[34px] leading-[1.06] font-semibold tracking-[-1px] text-ink-950 lg:text-[44px]">
                  Talk to a <span className="text-brand">real person.</span>
                </h2>
                <p className="max-w-[440px] text-[16px] leading-[1.6] text-ink-500">Pick whatever is easiest for you — the same small team answers every channel.</p>
              </Reveal>

              {s.whatsapp_url ? (
                <Reveal delay={60}>
                  <a
                    href={s.whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-4 rounded-[24px] border border-[#cfe9dc] bg-mint px-5 py-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevate)] lg:px-6"
                  >
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-[#25d366] text-white">
                      <WhatsAppIcon className="size-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="text-[17px] font-semibold text-ink-950">WhatsApp</span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-wa">Fastest reply</span>
                      </span>
                      <span className="mt-0.5 block truncate text-[14px] text-ink-500">{phoneDisplay || "Chat with our team"}{s.officeHours ? ` · ${s.officeHours}` : ""}</span>
                    </span>
                    <ArrowUpRight className="size-5 shrink-0 text-wa transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </Reveal>
              ) : null}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:[&>*:last-child:nth-child(odd)]:col-span-2">
                {s.phone ? (
                  <ChannelTile
                    href={`tel:${s.phone.replace(/[^\d+]/g, "")}`}
                    icon={Phone}
                    title="Call us"
                    value={phoneDisplay}
                    note={s.officeHours || undefined}
                    tone="bg-sky text-brand"
                    copy={phoneDisplay}
                    delay={120}
                  />
                ) : null}
                {s.email ? <ChannelTile href={`mailto:${s.email}`} icon={Mail} title="Email" value={s.email} note="Replies within a day" tone="bg-peach text-[#d9643a]" copy={s.email} delay={180} /> : null}
                {addressLine && mapOpen ? (
                  <ChannelTile href={mapOpen} icon={MapPin} title="Visit" value={s.address || s.city || s.hotelName} note={addressLine} tone="bg-mint text-wa" delay={240} />
                ) : null}
                {s.emergencyPhone ? (
                  <ChannelTile
                    href={`tel:${s.emergencyPhone.replace(/[^\d+]/g, "")}`}
                    icon={Siren}
                    title={s.emergencyLabel || "Front desk"}
                    value={formatPhoneForDisplay(s.emergencyPhone)}
                    note="Residents · any time"
                    tone="bg-red-50 text-red-600"
                    delay={300}
                  />
                ) : null}
              </div>
            </div>

            {/* ── Right: message form ── */}
            <Reveal delay={120} className="relative min-w-0 overflow-hidden rounded-[32px] border border-line bg-white/90 shadow-[var(--shadow-elevate)] backdrop-blur">
              <div className="h-1.5 bg-[linear-gradient(90deg,var(--color-brand),#60a5fa,#25d366)]" />
              <div className="p-6 lg:p-11">
                {sent ? (
                  <div className="flex min-h-[520px] flex-col items-center justify-center gap-5 text-center">
                    <span className="v2-zoom flex size-20 items-center justify-center rounded-full bg-mint text-wa">
                      <Check className="size-9" strokeWidth={2.4} />
                    </span>
                    <h2 className="font-display text-[34px] leading-tight font-semibold tracking-[-1px] text-ink-950">Message received.</h2>
                    <p className="max-w-[380px] text-[16px] leading-[1.6] text-ink-500">Thanks{sent !== true ? `, ${sent}` : ""} — we&apos;ll reply by email within a few hours. Need it faster? Message us on WhatsApp.</p>
                    <div className="flex flex-wrap justify-center gap-3">
                      <PillButton variant="outline" onClick={() => setSent(false)}>
                        Send another
                      </PillButton>
                      {s.whatsapp_url ? (
                        <PillLink href={s.whatsapp_url} target="_blank" variant="dark">
                          WhatsApp us
                        </PillLink>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                      <h2 className="font-display text-[34px] leading-[1.06] font-semibold tracking-[-1px] text-ink-950 lg:text-[48px]">
                        Send us <span className="text-brand">a message.</span>
                      </h2>
                      <span className="inline-flex w-fit items-center gap-2 rounded-full bg-cloud px-3.5 py-2 text-[13px] font-medium text-ink-700">
                        <Clock className="size-4 text-brand" /> Replies in a few hours
                      </span>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="mt-8 flex flex-col gap-4" noValidate>
                      <div>
                        <p className="v2-eyebrow mb-3 text-[11px] text-ink-500">What&apos;s it about?</p>
                        <div className="flex flex-wrap gap-2">
                          {TOPICS.map((t) => (
                            <button
                              key={t}
                              type="button"
                              aria-pressed={topic === t}
                              onClick={() => setTopic(topic === t ? null : t)}
                              className={cn(
                                "rounded-full border px-4 py-2 text-[14px] font-medium transition-all duration-200",
                                topic === t ? "border-ink-950 bg-ink-950 text-white" : "border-line bg-white text-ink-700 hover:border-ink-300",
                              )}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="min-w-0">
                          <FieldShell label="Full name" icon={<Users />} htmlFor="c-name" invalid={!!errors.guest_name}>
                            <input id="c-name" placeholder="Your name" autoComplete="name" className={fieldInputClass} {...register("guest_name")} />
                          </FieldShell>
                          {err(errors.guest_name?.message)}
                        </div>
                        <div className="min-w-0">
                          <FieldShell label="Email" icon={<Mail />} htmlFor="c-email" invalid={!!errors.guest_email}>
                            <input id="c-email" type="email" placeholder="you@example.com" autoComplete="email" className={fieldInputClass} {...register("guest_email")} />
                          </FieldShell>
                          {err(errors.guest_email?.message)}
                        </div>
                      </div>
                      <div>
                        <FieldShell label="Phone (optional)" icon={<Phone />} htmlFor="c-phone" invalid={!!errors.guest_phone}>
                          <input id="c-phone" type="tel" placeholder="+92 3XX XXX XXXX" autoComplete="tel" className={fieldInputClass} {...register("guest_phone")} />
                        </FieldShell>
                        {err(errors.guest_phone?.message)}
                      </div>
                      <div>
                        <label
                          htmlFor="c-msg"
                          className={cn(
                            "flex flex-col gap-2 rounded-[18px] border bg-white px-[18px] py-4 transition-[border-color,box-shadow] focus-within:border-brand focus-within:shadow-[0_0_0_4px_rgba(37,99,235,0.08)]",
                            errors.message ? "border-red-400" : "border-line",
                          )}
                        >
                          <span className="v2-eyebrow text-[11px] text-ink-500">Message</span>
                          <textarea
                            id="c-msg"
                            rows={7}
                            maxLength={2000}
                            placeholder="Tell us about the room you’re looking for…"
                            className="resize-none bg-transparent text-[15px] leading-[1.6] text-ink-950 outline-none placeholder:text-ink-300"
                            {...register("message")}
                          />
                          <span className="flex items-center gap-3 self-stretch">
                            <span className="h-1 flex-1 overflow-hidden rounded-full bg-cloud">
                              <span className="block h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${Math.min(100, (messageValue.length / 2000) * 100)}%` }} />
                            </span>
                            <span className="text-[12px] text-ink-500 tabular-nums">{messageValue.length} / 2000</span>
                          </span>
                        </label>
                        {err(errors.message?.message)}
                      </div>
                      <div className="mt-2 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                        <p className="flex items-center gap-2 text-[13px] text-ink-500">
                          <ShieldCheck className="size-4 text-wa" /> We only use your details to reply. No spam.
                        </p>
                        <PillButton type="submit" variant="dark" block className="sm:w-auto" loading={isSubmitting} disabled={isSubmitting}>
                          {isSubmitting ? "Sending…" : "Send message"}
                        </PillButton>
                      </div>
                    </form>
                  </>
                )}
              </div>
            </Reveal>
          </div>
        </section>

        {addressLine ? (
          <section className="px-5 pb-16 lg:px-16 lg:pb-[120px]">
            <Reveal className="relative mx-auto h-[420px] max-w-[1312px] overflow-hidden rounded-[32px] bg-sun lg:h-[480px] lg:rounded-[40px]">
              <iframe title={`${s.hotelName} on the map`} src={mapEmbed} className="absolute inset-0 size-full border-0 opacity-90 saturate-[0.85]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center px-5">
                <div className="pointer-events-auto flex flex-col items-center gap-3 rounded-[28px] bg-white/95 px-7 py-5 text-center shadow-[var(--shadow-elevate)] backdrop-blur">
                  <span className="flex size-14 items-center justify-center rounded-full bg-brand text-white shadow-[var(--shadow-glow-brand)]">
                    <MapPin className="size-6" />
                  </span>
                  <span className="text-[19px] font-medium text-ink-950">
                    {s.hotelName} · {s.address || s.city}
                  </span>
                  {mapOpen ? (
                    <PillLink href={mapOpen} target="_blank" variant="outline" size="md">
                      Open in Google Maps
                    </PillLink>
                  ) : null}
                </div>
              </div>
            </Reveal>
          </section>
        ) : null}

        {s.whatsapp_url || insta || fb ? (
          <section className="bg-cloud">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-5 py-[88px] lg:gap-14 lg:px-16 lg:py-[120px]">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <Reveal className="flex flex-col gap-6">
                  <Eyebrow>Community</Eyebrow>
                  <h2 className="font-display text-[34px] leading-[1.08] font-semibold tracking-[-1px] text-ink-950 lg:text-[48px]">
                    Find us <span className="text-brand lg:text-[64px]">on socials.</span>
                  </h2>
                </Reveal>
                <Reveal delay={100} className="text-[16px] text-ink-500 lg:text-[18px]">
                  Room drops, community events and resident stories.
                </Reveal>
              </div>
              <div className="grid gap-4 md:grid-cols-3 lg:gap-5">
                {[
                  s.whatsapp_url ? { href: s.whatsapp_url, icon: WhatsAppIcon, name: "WhatsApp", sub: phoneDisplay, tone: "bg-wa text-white", subTone: "text-white/80" } : null,
                  insta ? { href: insta.href, icon: Instagram, name: "Instagram", sub: handle(insta.href), tone: "bg-mint text-ink-950", subTone: "text-ink-500" } : null,
                  fb ? { href: fb.href, icon: Facebook, name: "Facebook", sub: s.hotelName, tone: "bg-peach text-ink-950", subTone: "text-ink-500" } : null,
                ]
                  .filter(Boolean)
                  .map((c, i) => {
                    const card = c!;
                    return (
                      <Reveal key={card.name} delay={i * 90}>
                        <a
                          href={card.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn("group flex h-[240px] flex-col justify-between rounded-[28px] p-8 transition-transform duration-500 hover:-translate-y-1", card.tone)}
                        >
                          <span className="flex items-start justify-between">
                            <card.icon className="size-8" strokeWidth={1.6} />
                            <ArrowRight className="size-5 text-brand-400 transition-transform duration-300 group-hover:-rotate-45" />
                          </span>
                          <span>
                            <span className="font-display block text-[36px] leading-[1.1] font-semibold tracking-[-0.6px]">{card.name}</span>
                            <span className={cn("mt-1 block text-[16px]", card.subTone)}>{card.sub}</span>
                          </span>
                        </a>
                      </Reveal>
                    );
                  })}
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter />
    </div>
  );
}
