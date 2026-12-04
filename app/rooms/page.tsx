"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { Calendar, Check, ChevronDown, SlidersHorizontal, Users, X } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useCurrency } from "@/components/currency-provider";
import { useSiteSettings } from "@/components/site-settings-provider";
import { RoomCard, RoomCardSkeleton } from "@/components/v2/room-card";
import { Eyebrow, PillButton, Reveal } from "@/components/v2/ui";
import { V2Select } from "@/components/v2/select";
import { normalizeRoomsFilterBounds } from "@/lib/rooms-filter";
import { ROOM_TYPES, fetchRooms, type MarketingRoom } from "@/lib/rooms-api";
import { buildStaySearchQuery, formatStayRange, parseStaySearch } from "@/lib/stay-dates";
import { cn } from "@/lib/utils";

const CAPACITY_OPTIONS = [1, 2, 3, 4] as const;
const PAGE_SIZE = 6;
const SORTS = [
  { v: "price_asc", l: "Price, low to high" },
  { v: "price_desc", l: "Price, high to low" },
  { v: "seats", l: "Most seats free" },
  { v: "recommended", l: "Recommended" },
] as const;
type SortKey = (typeof SORTS)[number]["v"];

export default function RoomsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <RoomsPageContent />
    </Suspense>
  );
}

/* ─────────── Filter controls (shared by sidebar and mobile sheet) ─────────── */

type FilterState = {
  price: [number, number];
  priceBounds: [number, number];
  setPrice: (v: [number, number]) => void;
  types: string[];
  toggleType: (v: string) => void;
  capacity: number[];
  toggleCapacity: (v: number) => void;
  amenities: string[];
  toggleAmenity: (v: string) => void;
  formatPrice: (n: number) => string;
  /** Room types and amenities that exist on the listed rooms (no empty filters). */
  typeOptions: string[];
  amenityOptions: string[];
};

function FilterLabel({ children }: { children: React.ReactNode }) {
  return <p className="v2-eyebrow mb-3.5 text-ink-500">{children}</p>;
}

function PriceFilter({ f }: { f: FilterState }) {
  const step = Math.max(500, Math.round((f.priceBounds[1] - f.priceBounds[0]) / 100 / 500) * 500);
  return (
    <div>
      <FilterLabel>Price / seat / month</FilterLabel>
      <SliderPrimitive.Root
        className="relative flex h-6 w-full touch-none items-center select-none"
        min={f.priceBounds[0]}
        max={f.priceBounds[1]}
        step={step}
        minStepsBetweenThumbs={1}
        value={f.price}
        onValueChange={(v) => f.setPrice([v[0], v[1]] as [number, number])}
        aria-label="Price range"
      >
        <SliderPrimitive.Track className="relative h-[3px] grow rounded-full bg-line">
          <SliderPrimitive.Range className="absolute h-full rounded-full bg-brand" />
        </SliderPrimitive.Track>
        {[0, 1].map((i) => (
          <SliderPrimitive.Thumb
            key={i}
            className="block size-5 rounded-full border-2 border-brand bg-white shadow-sm transition-transform hover:scale-110 focus-visible:ring-4 focus-visible:ring-brand/20 focus-visible:outline-none"
          />
        ))}
      </SliderPrimitive.Root>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {(["Min", "Max"] as const).map((l, i) => (
          <div key={l} className="rounded-[16px] border border-line px-[18px] py-3">
            <p className="v2-eyebrow text-[11px] text-ink-500">{l}</p>
            <p className="mt-0.5 text-[15px] font-semibold text-ink-950">{f.formatPrice(f.price[i])}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function TypeFilter({ f }: { f: FilterState }) {
  if (f.typeOptions.length < 2) return null;
  return (
    <div>
      <FilterLabel>Room type</FilterLabel>
      <div className="flex flex-wrap gap-2">
        {f.typeOptions.map((t) => {
          const on = f.types.includes(t);
          return (
            <button
              key={t}
              type="button"
              onClick={() => f.toggleType(t)}
              aria-pressed={on}
              className={cn(
                "rounded-full px-4 py-[9px] text-[13px] leading-[1.25] font-medium transition-colors",
                on ? "bg-ink-950 text-white" : "border border-line bg-white text-ink-700 hover:border-ink-300",
              )}
            >
              {t}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CapacityFilter({ f }: { f: FilterState }) {
  return (
    <div>
      <FilterLabel>Capacity (seats per room)</FilterLabel>
      <div className="grid grid-cols-4 gap-1 rounded-full bg-cloud p-1">
        {CAPACITY_OPTIONS.map((c) => {
          const on = f.capacity.includes(c);
          return (
            <button
              key={c}
              type="button"
              onClick={() => f.toggleCapacity(c)}
              aria-pressed={on}
              className={cn(
                "rounded-full py-2.5 text-[15px] font-semibold transition-all",
                on ? "bg-white text-ink-950 shadow-[0_4px_12px_-4px_rgba(8,10,13,0.18)]" : "text-ink-500 hover:text-ink-950",
              )}
            >
              {c}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AmenityFilter({ f, chips }: { f: FilterState; chips?: boolean }) {
  if (!f.amenityOptions.length) return null;
  return (
    <div>
      <FilterLabel>Amenities</FilterLabel>
      {chips ? (
        <div className="flex flex-wrap gap-2">
          {f.amenityOptions.map((a) => {
            const on = f.amenities.includes(a);
            return (
              <button
                key={a}
                type="button"
                onClick={() => f.toggleAmenity(a)}
                aria-pressed={on}
                className={cn(
                  "rounded-full px-4 py-[9px] text-[13px] font-medium transition-colors",
                  on ? "bg-ink-950 text-white" : "border border-line bg-white text-ink-700",
                )}
              >
                {a}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {f.amenityOptions.map((a) => {
            const on = f.amenities.includes(a);
            return (
              <label key={a} className="flex cursor-pointer items-center gap-3 text-[16px] text-ink-800">
                <input type="checkbox" checked={on} onChange={() => f.toggleAmenity(a)} className="peer sr-only" />
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-[6px] border transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-brand/20",
                    on ? "border-ink-950 bg-ink-950 text-white" : "border-line bg-white",
                  )}
                >
                  {on ? <Check className="size-3.5" strokeWidth={3} /> : null}
                </span>
                {a}
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ─────────── Page ─────────── */

function RoomsPageContent() {
  const searchParams = useSearchParams();
  const staySearch = useMemo(() => parseStaySearch(searchParams), [searchParams]);
  const typeFromQuery = searchParams.get("type");
  const { roomsFilterMinPrice, roomsFilterMaxPrice } = useSiteSettings();
  const settingsBounds = useMemo(
    () => normalizeRoomsFilterBounds(roomsFilterMinPrice, roomsFilterMaxPrice),
    [roomsFilterMinPrice, roomsFilterMaxPrice],
  );
  const { currency, formatPrice, ready } = useCurrency();
  const [rooms, setRooms] = useState<MarketingRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [priceBounds, setPriceBounds] = useState<[number, number]>(settingsBounds);
  const [price, setPrice] = useState<[number, number]>(settingsBounds);
  const [types, setTypes] = useState<string[]>(() =>
    typeFromQuery && (ROOM_TYPES as readonly string[]).includes(typeFromQuery) ? [typeFromQuery] : [],
  );
  const [capacity, setCapacity] = useState<number[]>([]);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>("price_asc");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    setPriceBounds(settingsBounds);
    setPrice(settingsBounds);
  }, [settingsBounds]);

  useEffect(() => {
    if (typeFromQuery && (ROOM_TYPES as readonly string[]).includes(typeFromQuery)) setTypes([typeFromQuery]);
  }, [typeFromQuery]);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const list = await fetchRooms({ limit: 100, currency });
        if (!cancelled) setRooms(list);
      } catch (e) {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : "Failed to load rooms");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [currency, ready]);

  useEffect(() => {
    if (!sheetOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sheetOpen]);

  const toggle = <T,>(set: React.Dispatch<React.SetStateAction<T[]>>) => (v: T) =>
    set((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));

  const filtered = useMemo(() => {
    const list = rooms.filter(
      (r) =>
        r.price >= price[0] &&
        r.price <= price[1] &&
        (types.length === 0 || types.includes(r.type)) &&
        (capacity.length === 0 || capacity.includes(r.capacity)) &&
        (amenities.length === 0 || amenities.every((a) => r.amenities.includes(a))) &&
        (!staySearch || (r.beds_available >= staySearch.seats && r.capacity >= staySearch.seats)),
    );
    if (sort === "price_asc") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "price_desc") return [...list].sort((a, b) => b.price - a.price);
    if (sort === "seats") return [...list].sort((a, b) => b.beds_available - a.beds_available);
    return list;
  }, [rooms, price, types, capacity, amenities, staySearch, sort]);

  useEffect(() => setVisible(PAGE_SIZE), [price, types, capacity, amenities, sort]);

  // Only offer filters that match real rooms: amenities sorted by how many rooms have them.
  const amenityOptions = useMemo(() => {
    const count = new Map<string, number>();
    for (const r of rooms) for (const a of new Set(r.amenities.map((x) => x.trim()).filter(Boolean))) count.set(a, (count.get(a) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([a]) => a);
  }, [rooms]);
  const typeOptions = useMemo(() => {
    const present = new Set(rooms.map((r) => r.type).filter(Boolean));
    const known = (ROOM_TYPES as readonly string[]).filter((t) => present.has(t));
    return [...known, ...[...present].filter((t) => !known.includes(t)).sort()];
  }, [rooms]);

  // Drop selections that no longer exist (e.g. an amenity removed in the dashboard).
  useEffect(() => {
    if (!rooms.length) return;
    setAmenities((prev) => (prev.every((a) => amenityOptions.includes(a)) ? prev : prev.filter((a) => amenityOptions.includes(a))));
  }, [rooms.length, amenityOptions]);

  const priceActive = price[0] !== priceBounds[0] || price[1] !== priceBounds[1];
  const activeFilterCount = (types.length ? 1 : 0) + (capacity.length ? 1 : 0) + (amenities.length ? 1 : 0) + (priceActive ? 1 : 0);

  const reset = () => {
    setPrice(priceBounds);
    setTypes([]);
    setCapacity([]);
    setAmenities([]);
  };

  const f: FilterState = {
    price,
    priceBounds,
    setPrice,
    types,
    toggleType: toggle(setTypes),
    capacity,
    toggleCapacity: toggle(setCapacity),
    amenities,
    toggleAmenity: toggle(setAmenities),
    formatPrice,
    typeOptions,
    amenityOptions,
  };

  const activeChips: { key: string; label: string; clear: () => void }[] = [
    ...types.map((t) => ({ key: `t-${t}`, label: t, clear: () => f.toggleType(t) })),
    ...capacity.map((c) => ({ key: `c-${c}`, label: `${c} seat${c === 1 ? "" : "s"} / room`, clear: () => f.toggleCapacity(c) })),
    ...amenities.map((a) => ({ key: `a-${a}`, label: a, clear: () => f.toggleAmenity(a) })),
    ...(priceActive ? [{ key: "price", label: `${formatPrice(price[0])} – ${formatPrice(price[1])}`, clear: () => setPrice(priceBounds) }] : []),
  ];

  const bookingHref = (r: MarketingRoom) =>
    staySearch ? `/room/${r.id}?${buildStaySearchQuery(staySearch)}${searchParams.get("months") ? `&months=${searchParams.get("months")}` : ""}` : `/room/${r.id}`;

  return (
    <div className="v2 min-h-screen bg-white">
      <SiteHeader />

      <section className="mx-auto max-w-[1440px] px-5 pt-7 pb-6 lg:px-16 lg:pt-20 lg:pb-12">
        <div className="v2-rise">
          <Eyebrow>Rooms</Eyebrow>
        </div>
        <div className="mt-4 flex flex-col gap-4 lg:mt-9 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[820px]">
            <h1 className="v2-rise font-display text-[40px] leading-[1.05] font-semibold tracking-[-1.5px] text-ink-950 lg:text-[64px]" style={{ ["--v2-delay" as string]: "80ms" }}>
              Find your <span className="text-brand lg:text-[92px] lg:leading-[0.98] lg:tracking-[-2px]">seat.</span>
              <span className="sr-only"> — hostel rooms and shared seats in Lahore</span>
            </h1>
            <p className="v2-rise mt-3 text-[16px] leading-[1.65] text-ink-500 lg:mt-7 lg:text-[18px]" style={{ ["--v2-delay" as string]: "160ms" }}>
              Compare hostel rooms in Lahore and book one or more seats. Every seat includes WiFi, utilities, housekeeping and 24/7 security.
            </p>
            {staySearch ? (
              <div className="v2-rise mt-4 inline-flex flex-wrap items-center gap-3 rounded-full border border-brand/25 bg-sky px-4 py-2.5 text-[14px]" style={{ ["--v2-delay" as string]: "200ms" }}>
                <Calendar className="size-4 text-brand" />
                <span className="font-semibold">{formatStayRange(staySearch.checkIn, staySearch.checkOut)}</span>
                <span className="flex items-center gap-1 text-ink-500">
                  <Users className="size-3.5" /> {staySearch.seats} {staySearch.seats === 1 ? "seat" : "seats"}
                </span>
                <Link href="/" className="font-semibold text-brand hover:underline">
                  Change
                </Link>
              </div>
            ) : null}
          </div>
          <div className="v2-rise hidden lg:block" style={{ ["--v2-delay" as string]: "200ms" }}>
            <V2Select value={sort} options={SORTS.map((o) => ({ value: o.v, label: o.l }))} onChange={(v) => setSort(v as SortKey)} align="end" title="Sort rooms" minWidth={220}>
              <button
                type="button"
                aria-label="Sort rooms"
                className="group inline-flex items-center gap-2 rounded-full border border-line bg-white py-3 pr-4 pl-[18px] text-[13px] font-medium text-ink-950 transition-colors hover:border-ink-300 data-[state=open]:border-ink-950"
              >
                Sort: {SORTS.find((o) => o.v === sort)?.l}
                <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" />
              </button>
            </V2Select>
          </div>
        </div>

        {/* Mobile toolbar */}
        <div className="mt-4 flex items-center gap-2 lg:hidden">
          <button type="button" onClick={() => setSheetOpen(true)} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink-950 py-2.5 pr-4 pl-4 text-[13px] font-medium text-white">
            <SlidersHorizontal className="size-4" /> Filters{activeFilterCount ? ` · ${activeFilterCount}` : ""}
          </button>
          <div className="v2-no-scrollbar -mr-5 flex gap-2 overflow-x-auto pr-5">
            {typeOptions.map((t) => {
              const on = types.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => f.toggleType(t)}
                  className={cn("shrink-0 rounded-full px-4 py-[9px] text-[13px] font-medium", on ? "bg-brand-100 text-ink-950" : "border border-line text-ink-700")}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-8 px-5 pb-20 lg:grid-cols-[320px_1fr] lg:px-16 lg:pb-[120px]">
        <aside className="hidden self-start lg:sticky lg:top-28 lg:block">
          <div className="v2-rise rounded-[28px] border border-line bg-white p-7" style={{ ["--v2-delay" as string]: "240ms" }}>
            <div className="flex items-center justify-between border-b border-line pb-6">
              <h2 className="text-[22px] font-semibold tracking-[-0.3px] text-ink-950">Refine results</h2>
              {activeFilterCount ? (
                <span className="rounded-full bg-brand-100 px-3.5 py-2 text-[13px] font-medium text-ink-950">{activeFilterCount} active</span>
              ) : null}
            </div>
            <div className="flex flex-col gap-8 pt-7">
              <PriceFilter f={f} />
              <TypeFilter f={f} />
              <CapacityFilter f={f} />
              <AmenityFilter f={f} />
            </div>
            <div className="mt-8 flex items-center justify-between border-t border-line pt-6 text-[13px]">
              <button type="button" onClick={reset} className="font-medium text-ink-950 hover:text-brand disabled:opacity-40" disabled={!activeFilterCount}>
                Clear all filters
              </button>
              <span className="text-ink-500">
                {filtered.length} result{filtered.length === 1 ? "" : "s"}
              </span>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center gap-2.5">
            <span className="text-[13px] text-ink-500 lg:text-[16px] lg:font-semibold lg:text-ink-950">
              {loading ? "Loading rooms…" : (
                <>
                  <span className="lg:hidden">
                    {filtered.length} room{filtered.length === 1 ? "" : "s"} · sorted by{" "}
                    <V2Select value={sort} options={SORTS.map((o) => ({ value: o.v, label: o.l }))} onChange={(v) => setSort(v as SortKey)} title="Sort rooms" minWidth={220}>
                      <button type="button" className="inline-flex items-center gap-1 font-medium text-ink-950 underline-offset-2 hover:underline">
                        {SORTS.find((o) => o.v === sort)?.l.toLowerCase()}
                        <ChevronDown className="size-3.5" />
                      </button>
                    </V2Select>
                  </span>
                  <span className="hidden lg:inline">
                    Showing {filtered.length} room{filtered.length === 1 ? "" : "s"}
                  </span>
                </>
              )}
            </span>
            <div className="hidden flex-wrap gap-2 lg:flex">
              {activeChips.map((c) => (
                <button key={c.key} type="button" onClick={c.clear} className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 py-2 pr-3 pl-3.5 text-[13px] font-medium text-ink-950 transition-colors hover:bg-brand/20">
                  {c.label} <X className="size-3.5" />
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <RoomCardSkeleton key={i} />
              ))}
            </div>
          ) : loadError ? (
            <div className="rounded-[28px] border border-dashed border-ink-300 p-14 text-center">
              <p className="font-display text-[22px] font-semibold text-red-600">Could not load rooms</p>
              <p className="mt-2 text-ink-500">{loadError}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-ink-300 p-14 text-center">
              <p className="font-display text-[22px] font-semibold">
                {rooms.length === 0 ? "No seats available right now" : staySearch ? "No rooms available for these dates" : "No rooms match these filters"}
              </p>
              <p className="mx-auto mt-2 max-w-md text-ink-500">
                {rooms.length === 0
                  ? "All rooms are fully booked. Check back later when seats open up."
                  : staySearch
                    ? "Try different dates, fewer seats, or remove some filters."
                    : "Try widening your price range or removing some filters."}
              </p>
              {activeFilterCount ? (
                <div className="mt-6 flex justify-center">
                  <PillButton variant="dark" onClick={reset}>
                    Reset filters
                  </PillButton>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:gap-6">
                {filtered.slice(0, visible).map((r, i) => (
                  <Reveal key={r.id} delay={(i % 2) * 90}>
                    <RoomCard room={r} href={bookingHref(r)} />
                  </Reveal>
                ))}
              </div>
              {filtered.length > visible ? (
                <div className="mt-10 flex justify-center">
                  <PillButton variant="dark" onClick={() => setVisible((v) => v + PAGE_SIZE)} className="w-full sm:w-auto" block>
                    Load more rooms
                  </PillButton>
                </div>
              ) : null}
            </>
          )}
        </div>
      </section>

      {/* Mobile filters sheet */}
      {sheetOpen ? (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Refine results">
          <button type="button" aria-label="Close filters" className="v2-fade-in absolute inset-0 bg-ink-950/50" onClick={() => setSheetOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-[32px] bg-white" style={{ animation: "v2-sheet-up 0.45s cubic-bezier(0.22,1,0.36,1) both" }}>
            <span className="mx-auto mt-3 h-1.5 w-11 rounded-full bg-line" />
            <div className="flex items-center justify-between px-5 pt-5 pb-2">
              <h2 className="font-display text-[26px] font-semibold tracking-[-0.5px]">Refine results</h2>
              <button type="button" onClick={reset} className="text-[14px] font-medium text-brand">
                Clear all
              </button>
            </div>
            <div className="flex flex-col gap-6 overflow-y-auto px-5 pt-3 pb-4">
              <PriceFilter f={f} />
              <TypeFilter f={f} />
              <CapacityFilter f={f} />
              <AmenityFilter f={f} chips />
            </div>
            <div className="px-5 pt-2 pb-6">
              <PillButton block onClick={() => setSheetOpen(false)}>
                Show {filtered.length} room{filtered.length === 1 ? "" : "s"}
              </PillButton>
            </div>
          </div>
        </div>
      ) : null}

      <SiteFooter />
    </div>
  );
}
