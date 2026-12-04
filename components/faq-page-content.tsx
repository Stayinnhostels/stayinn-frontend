"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { FaqItem, PhotoHero } from "@/components/v2/sections";
import { PillLink, Reveal } from "@/components/v2/ui";
import { normalizeFaqs } from "@/lib/faqs";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

const GENERAL = "General";
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Help centre: FAQs from dashboard Website → FAQ, grouped by topic (Figma V2 "FAQ"). */
export function FaqPageContent() {
  const s = useSiteSettings();
  const faqs = useMemo(
    () => normalizeFaqs(s as unknown as Record<string, unknown>).filter((f) => f.q.trim() || f.a.trim()),
    [s],
  );
  const [query, setQuery] = useState("");
  const isMobile = useIsMobile();
  const [topic, setTopic] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(faqs[0] ? `0` : null);

  const topics = useMemo(() => {
    const order: string[] = [];
    for (const f of faqs) {
      const c = f.category?.trim() || GENERAL;
      if (!order.includes(c)) order.push(c);
    }
    return order;
  }, [faqs]);

  const q = query.trim().toLowerCase();
  const indexed = faqs.map((f, i) => ({ ...f, i, cat: f.category?.trim() || GENERAL }));
  const visible = indexed.filter((f) => (!topic || f.cat === topic) && (!q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)));
  const groups = topics.map((t) => ({ t, items: visible.filter((f) => f.cat === t) })).filter((g) => g.items.length);

  return (
    <>
      <PhotoHero
        seoSuffix="— Stay Inn Hostels FAQs"
        image="/v2/room-4seater.png"
        eyebrow={s.faqBadgeText && s.faqBadgeText !== "FAQ" ? s.faqBadgeText : "Help centre"}
        height="md"
        center
        overlay="full"
        before={s.faqTitleLine1 || "How can we"}
        accent={s.faqTitleAccent || "help?"}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            document.getElementById("faq-list")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
          className="v2-glass mx-auto flex w-full max-w-[640px] items-center gap-3 rounded-full py-1.5 pr-1.5 pl-5"
          role="search"
        >
          <Search className="size-5 shrink-0 text-white/80" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isMobile ? "Search questions…" : "Search rooms, payments, rules…"}
            aria-label="Search questions"
            className="min-w-0 flex-1 bg-transparent text-[16px] text-white outline-none placeholder:text-white/65"
          />
          {query ? (
            <button type="button" onClick={() => setQuery("")} className="text-white/80 hover:text-white" aria-label="Clear search">
              <X className="size-4" />
            </button>
          ) : null}
          <button type="submit" className="rounded-full bg-brand px-5 py-2 text-[14px] font-medium text-white transition-colors hover:bg-brand-600">
            Search
          </button>
        </form>
        <div className="mx-auto mt-5 flex max-w-[720px] flex-wrap justify-center gap-2">
          {[null, ...topics].map((t) => (
            <button
              key={t ?? "all"}
              type="button"
              onClick={() => setTopic(t)}
              className={cn(
                "rounded-full px-4 py-2 text-[13px] font-medium transition-colors",
                topic === t ? "bg-brand-100 text-ink-950" : "v2-glass text-white hover:bg-white/20",
              )}
            >
              {t ?? "All"}
            </button>
          ))}
        </div>
      </PhotoHero>

      <section id="faq-list" className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] scroll-mt-24 gap-10 px-5 py-16 lg:grid-cols-[320px_1fr] lg:gap-24 lg:px-16 lg:py-[120px]">
        <nav className="hidden self-start lg:sticky lg:top-32 lg:block" aria-label="Topics">
          <p className="v2-eyebrow text-ink-500">Topics</p>
          <ul className="mt-4 flex flex-col gap-1">
            {topics.map((t) => {
              const n = indexed.filter((f) => f.cat === t).length;
              const on = topic === t;
              return (
                <li key={t}>
                  <button
                    type="button"
                    onClick={() => {
                      setTopic(on ? null : t);
                      document.getElementById(`topic-${slug(t)}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className={cn("flex w-full items-center justify-between rounded-[14px] px-4 py-3 text-left text-[15px] transition-colors", on ? "bg-cloud font-medium text-ink-950" : "text-ink-500 hover:text-ink-950")}
                  >
                    {t}
                    <span className="v2-eyebrow text-brand">{n}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex min-w-0 flex-col gap-14">
          {groups.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-ink-300 p-12 text-center">
              <p className="font-display text-[22px] font-semibold">No questions match “{query}”</p>
              <p className="mt-2 text-ink-500">Try another word, or ask us directly.</p>
            </div>
          ) : (
            groups.map((g) => (
              <Reveal key={g.t} id={`topic-${slug(g.t)}`} className="scroll-mt-32">
                <h2 className="font-display mb-6 text-[28px] font-semibold tracking-[-0.6px] text-ink-950 lg:text-[36px]">{g.t}</h2>
                <div className="border-b border-line">
                  {g.items.map((f) => (
                    <FaqItem
                      key={f.i}
                      number={String(f.i + 1).padStart(2, "0")}
                      question={f.q}
                      answer={<p className="whitespace-pre-line">{f.a}</p>}
                      open={open === String(f.i) || (!!q && visible.length <= 3)}
                      onToggle={() => setOpen((o) => (o === String(f.i) ? null : String(f.i)))}
                      size="sm"
                    />
                  ))}
                </div>
              </Reveal>
            ))
          )}
        </div>
      </section>

      <section className="px-5 pb-20 lg:px-16 lg:pb-[140px]">
        <Reveal className="mx-auto flex max-w-[1312px] flex-col gap-6 rounded-[32px] bg-sky px-7 py-10 lg:flex-row lg:items-center lg:justify-between lg:rounded-[36px] lg:px-14 lg:py-16">
          <div>
            <h2 className="font-display text-[32px] leading-[1.08] font-semibold tracking-[-1px] text-ink-950 lg:text-[48px]">
              Still have <span className="text-brand lg:text-[60px]">a question?</span>
            </h2>
            <p className="mt-3 text-[16px] text-ink-500 lg:text-[18px]">
              {s.faqIntro || `A real person replies on WhatsApp — usually within minutes, ${s.officeHours}.`}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            {s.whatsapp_url ? (
              <PillLink href={s.whatsapp_url} target="_blank">
                Chat on WhatsApp
              </PillLink>
            ) : null}
            <PillLink href={s.faqCtaHref || "/contact"} variant="outline" icon={!s.whatsapp_url}>
              Contact us
            </PillLink>
          </div>
        </Reveal>
      </section>
    </>
  );
}
