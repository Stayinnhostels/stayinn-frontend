"use client";

import { useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { PhotoHero } from "@/components/v2/sections";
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
      </PhotoHero>

      <section id="faq-list" className="mx-auto max-w-[920px] scroll-mt-24 px-5 py-12 lg:py-16">
        <div className="min-w-0">
          <div className="v2-no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0" role="tablist" aria-label="Topics">
            {[null, ...topics].map((t) => {
              const on = topic === t;
              const n = t ? indexed.filter((f) => f.cat === t).length : indexed.length;
              return (
                <button
                  key={t ?? "all"}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setTopic(t)}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-[14px] font-medium whitespace-nowrap transition-colors",
                    on ? "border-ink-950 bg-ink-950 text-white" : "border-line bg-white text-ink-700 hover:border-ink-300",
                  )}
                >
                  {t ?? "All questions"}
                  <span className={cn("text-[12px] tabular-nums", on ? "text-white/60" : "text-ink-300")}>{n}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col gap-8">
            {groups.length === 0 ? (
              <div className="rounded-[24px] bg-cloud px-6 py-12 text-center">
                <p className="font-display text-[22px] font-semibold tracking-[-0.4px] text-ink-950">No questions match “{query}”</p>
                <p className="mt-2 text-ink-500">Try another word, or ask us directly.</p>
              </div>
            ) : (
              groups.map((g) => (
                <div key={g.t} id={`topic-${slug(g.t)}`} className="scroll-mt-28">
                  {!topic ? <p className="v2-eyebrow mb-3 text-ink-500">{g.t}</p> : null}
                  <div className="flex flex-col gap-2.5">
                    {g.items.map((f) => {
                      const isOpen = open === String(f.i) || (!!q && visible.length <= 3);
                      return (
                        <div
                          key={f.i}
                          className={cn(
                            "rounded-[22px] border transition-[background-color,border-color,box-shadow] duration-300",
                            isOpen ? "border-line bg-white shadow-[0_18px_40px_-28px_rgba(15,23,42,0.35)]" : "border-transparent bg-cloud hover:bg-[#eef1f6]",
                          )}
                        >
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            aria-controls={`faq-a-${f.i}`}
                            onClick={() => setOpen((o) => (o === String(f.i) ? null : String(f.i)))}
                            className="flex w-full items-center gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                          >
                            <span className="min-w-0 flex-1 text-[16px] leading-[1.35] font-semibold tracking-[-0.2px] text-ink-950 sm:text-[18px]">{f.q}</span>
                            <span
                              className={cn(
                                "flex size-9 shrink-0 items-center justify-center rounded-full transition-[transform,background-color,color] duration-300",
                                isOpen ? "rotate-45 bg-brand text-white" : "bg-white text-ink-950",
                              )}
                            >
                              <Plus className="size-4" />
                            </span>
                          </button>
                          <div id={`faq-a-${f.i}`} className="v2-collapse" data-open={isOpen ? "true" : "false"}>
                            <div>
                              <p className="px-5 pb-5 text-[15px] leading-[1.65] whitespace-pre-line text-ink-500 sm:px-6 sm:pr-16 sm:pb-6">{f.a}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <Reveal className="mt-10 flex flex-col gap-5 rounded-[24px] bg-cloud px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <h2 className="font-display text-[22px] leading-[1.15] font-semibold tracking-[-0.5px] text-ink-950 lg:text-[24px]">
              Still have <span className="text-brand">a question?</span>
            </h2>
            <p className="mt-1 text-[14px] text-ink-500">
              {s.faqIntro || `A real person replies on WhatsApp — usually within minutes, ${s.officeHours}.`}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row">
            {s.whatsapp_url ? (
              <PillLink href={s.whatsapp_url} target="_blank" size="md">
                WhatsApp
              </PillLink>
            ) : null}
            <PillLink href={s.faqCtaHref || "/contact"} variant="outline" size="md" icon={!s.whatsapp_url}>
              Contact us
            </PillLink>
          </div>
        </Reveal>
      </section>
    </>
  );
}
