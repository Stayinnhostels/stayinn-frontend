"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowUpRight, Check, Facebook, Instagram, Mail, Phone, Users } from "lucide-react";
import { useState } from "react";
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

        <section className="mx-auto max-w-[1440px] px-5 pt-12 pb-6 lg:px-16 lg:pt-16 lg:pb-8">
          <Reveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Eyebrow>Get in touch</Eyebrow>
              <h2 className="font-display mt-4 text-[34px] leading-[1.06] font-semibold tracking-[-1px] text-ink-950 lg:text-[48px]">
                Talk to a <span className="text-brand">real person.</span>
              </h2>
            </div>
            <p className="max-w-[400px] text-[16px] leading-[1.6] text-ink-500 lg:text-right">
              The same small team answers every channel — pick whatever is easiest for you.
            </p>
          </Reveal>

        </section>

        <section className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-4 px-5 py-4 lg:grid-cols-2 lg:px-16">
          {/* ── Left: visit card ── */}
          <Reveal className="relative flex min-h-[420px] overflow-hidden rounded-[28px] bg-ink-950 text-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/v2/why-photo.png" alt="" aria-hidden className="absolute inset-0 size-full object-cover" />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,9,12,0.15)_0%,rgba(8,9,12,0.8)_100%)]" />
            <div className="relative mt-auto flex w-full flex-col gap-5 p-7 lg:p-9">
              <div>
                <p className="v2-eyebrow text-white/70">Visit us</p>
                <h3 className="font-display mt-2 text-[28px] leading-[1.1] font-semibold tracking-[-0.6px] lg:text-[34px]">
                  Come see <span className="text-brand-400">the rooms.</span>
                </h3>
              </div>
              <dl className="flex flex-col gap-2 text-[15px]">
                {addressLine ? (
                  <div className="flex gap-3">
                    <dt className="w-16 shrink-0 text-white/60">Where</dt>
                    <dd className="text-white">{addressLine}</dd>
                  </div>
                ) : null}
                {s.officeHours ? (
                  <div className="flex gap-3">
                    <dt className="w-16 shrink-0 text-white/60">Hours</dt>
                    <dd className="text-white">{s.officeHours}</dd>
                  </div>
                ) : null}
                {s.emergencyPhone ? (
                  <div className="flex gap-3">
                    <dt className="w-16 shrink-0 text-white/60">{s.emergencyLabel || "Desk"}</dt>
                    <dd>
                      <a href={`tel:${s.emergencyPhone.replace(/[^\d+]/g, "")}`} className="text-white hover:underline">
                        {formatPhoneForDisplay(s.emergencyPhone)}
                      </a>
                      <span className="text-white/60"> · residents, any time</span>
                    </dd>
                  </div>
                ) : null}
              </dl>
              <div className="flex flex-wrap items-center gap-3">
                {mapOpen ? (
                  <PillLink href={mapOpen} target="_blank" variant="ivory" size="md">
                    Get directions
                  </PillLink>
                ) : null}
                {insta ? (
                  <a href={insta.href} target="_blank" rel="noopener noreferrer" aria-label={`Instagram ${handle(insta.href)}`} className="v2-glass flex size-11 items-center justify-center rounded-full text-white hover:bg-white/20">
                    <Instagram className="size-[18px]" />
                  </a>
                ) : null}
                {fb ? (
                  <a href={fb.href} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="v2-glass flex size-11 items-center justify-center rounded-full text-white hover:bg-white/20">
                    <Facebook className="size-[18px]" />
                  </a>
                ) : null}
              </div>
            </div>
          </Reveal>

          {/* ── Right: message form ── */}
          <Reveal delay={80} className="min-w-0 rounded-[28px] border border-line bg-white p-6 sm:p-8 lg:p-10">
            {sent ? (
              <div className="flex min-h-[460px] flex-col items-start justify-center gap-4">
                <span className="flex size-12 items-center justify-center rounded-full bg-white text-wa">
                  <Check className="size-6" strokeWidth={2.4} />
                </span>
                <h2 className="font-display text-[30px] leading-tight font-semibold tracking-[-0.8px] text-ink-950">Message received.</h2>
                <p className="max-w-[420px] text-[16px] leading-[1.6] text-ink-500">
                  Thanks{sent !== true ? `, ${sent}` : ""}. We&apos;ll reply by email within a few hours. Need it sooner? Message us on WhatsApp.
                </p>
                <div className="mt-2 flex flex-wrap gap-3">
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
                <h2 className="font-display text-[28px] leading-[1.08] font-semibold tracking-[-0.8px] text-ink-950 lg:text-[36px]">Send us <span className="text-brand">a message.</span></h2>
                <p className="mt-2 text-[15px] text-ink-500">We reply by email, usually within a few hours.</p>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-7 flex flex-col gap-4" noValidate>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="What's it about?">
                    {TOPICS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={topic === t}
                        onClick={() => setTopic(topic === t ? null : t)}
                        className={cn(
                          "rounded-full border px-4 py-2 text-[14px] transition-colors",
                          topic === t ? "border-ink-950 bg-ink-950 text-white" : "border-line bg-white text-ink-700 hover:border-ink-300",
                        )}
                      >
                        {t}
                      </button>
                    ))}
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
                      <span className="flex items-center justify-between text-[12px] text-ink-500">
                        <span className="v2-eyebrow text-[11px]">Message</span>
                        <span className="tabular-nums">{messageValue.length} / 2000</span>
                      </span>
                      <textarea
                        id="c-msg"
                        rows={6}
                        maxLength={2000}
                        placeholder="Tell us about the room you’re looking for…"
                        className="resize-none bg-transparent text-[15px] leading-[1.6] text-ink-950 outline-none placeholder:text-ink-300"
                        {...register("message")}
                      />
                    </label>
                    {err(errors.message?.message)}
                  </div>
                  <div className="mt-1 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[13px] text-ink-500">We only use your details to reply.</p>
                    <PillButton type="submit" variant="dark" block className="sm:w-auto" loading={isSubmitting} disabled={isSubmitting}>
                      {isSubmitting ? "Sending…" : "Send message"}
                    </PillButton>
                  </div>
                </form>
              </>
            )}
          </Reveal>
        </section>

        <section className="mx-auto grid max-w-[1440px] gap-4 px-5 pb-4 md:grid-cols-3 lg:px-16">
          {s.whatsapp_url ? (
            <Reveal delay={0}>
              <a href={s.whatsapp_url} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col justify-between gap-5 rounded-[24px] bg-wa px-6 py-5 text-white transition-transform duration-500 hover:-translate-y-1">
                <span className="flex items-center justify-between">
                  <span className="text-[14px] text-white/75">WhatsApp · fastest reply</span>
                  <ArrowUpRight className="size-5 text-white/80 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
                <span>
                  <span className="font-display block text-[20px] leading-[1.2] font-semibold tracking-[-0.4px] lg:text-[22px]">{phoneDisplay || "Chat with us"}</span>
                  <span className="mt-1 block text-[14px] text-white/75">{s.officeHours || "Usually replies in minutes"}</span>
                </span>
              </a>
            </Reveal>
          ) : null}
          {s.phone ? (
            <Reveal delay={80}>
              <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="group flex h-full flex-col justify-between gap-5 rounded-[24px] bg-cloud px-6 py-5 transition-transform duration-500 hover:-translate-y-1">
                <span className="flex items-center justify-between">
                  <span className="text-[14px] text-ink-500">Call us</span>
                  <ArrowUpRight className="size-5 text-ink-300 transition-[transform,color] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
                </span>
                <span>
                  <span className="font-display block text-[20px] leading-[1.2] font-semibold tracking-[-0.4px] text-ink-950 lg:text-[22px]">{phoneDisplay}</span>
                  <span className="mt-1 block text-[14px] text-ink-500">{s.officeHours || "During office hours"}</span>
                </span>
              </a>
            </Reveal>
          ) : null}
          {s.email ? (
            <Reveal delay={160}>
              <a href={`mailto:${s.email}`} className="group flex h-full flex-col justify-between gap-5 rounded-[24px] bg-cloud px-6 py-5 transition-transform duration-500 hover:-translate-y-1">
                <span className="flex items-center justify-between">
                  <span className="text-[14px] text-ink-500">Email</span>
                  <ArrowUpRight className="size-5 text-ink-300 transition-[transform,color] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
                </span>
                <span className="min-w-0">
                  <span className="font-display block truncate text-[20px] leading-[1.2] font-semibold tracking-[-0.4px] text-ink-950 lg:text-[22px]">{s.email}</span>
                  <span className="mt-1 block text-[14px] text-ink-500">Replies within a day</span>
                </span>
              </a>
            </Reveal>
          ) : null}
        </section>

        {addressLine ? (
          <section className="px-5 pt-4 pb-12 lg:px-16 lg:pb-16">
            <Reveal className="mx-auto max-w-[1312px]">
              <div className="relative h-[320px] overflow-hidden rounded-[28px] bg-cloud lg:h-[380px]">
                <iframe title={`${s.hotelName} on the map`} src={mapEmbed} className="absolute inset-0 size-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              </div>
              <div className="mt-4 flex flex-col gap-1 text-[15px] sm:flex-row sm:items-center sm:justify-between">
                <span className="text-ink-950">
                  <span className="font-medium">{s.hotelName}</span> <span className="text-ink-500">· {addressLine}</span>
                </span>
                {mapOpen ? (
                  <a href={mapOpen} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
                    Open in Google Maps <ArrowUpRight className="size-4" />
                  </a>
                ) : null}
              </div>
            </Reveal>
          </section>
        ) : null}
      </main>
      <SiteFooter />
    </div>
  );
}
