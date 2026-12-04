"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BedSingle,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  Home,
  Lock,
  Minus,
  Plus,
  Share2,
  Shirt,
  ShieldCheck,
  Sparkles,
  Tv,
  Users,
  Wifi,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RoomReviewsSection } from "@/components/room-reviews-section";
import { useCurrency } from "@/components/currency-provider";
import { useSiteSettings } from "@/components/site-settings-provider";
import { RoomCard, roomTitle } from "@/components/v2/room-card";
import { CheckList, Chip, PillLink, Reveal } from "@/components/v2/ui";
import { V2Select } from "@/components/v2/select";
import { checkOutForMonths, formatMoveInLabel } from "@/components/v2/home/home-hero";
import {
  fetchRoomById,
  fetchRoomSeats,
  fetchRooms,
  isRoomListedOnSite,
  seatCode,
  type MarketingRoom,
  type RoomSeat,
} from "@/lib/rooms-api";
import { formatTime24h } from "@/lib/booking-rules";
import { securityDepositForSeats } from "@/lib/security-deposit";
import { clampMoveInDate, nightsBetween, parseStaySearch, todayIsoDate } from "@/lib/stay-dates";
import { cn } from "@/lib/utils";

const STAY_OPTIONS = [1, 2, 3, 6, 12] as const;

const AMENITY_ICONS: [RegExp, LucideIcon][] = [
  [/wi-?fi|internet/i, Wifi],
  [/\bac\b|air/i, Sparkles],
  [/locker/i, Lock],
  [/study|desk|table/i, BookOpen],
  [/wardrobe|closet|cupboard/i, Home],
  [/laundry|wash/i, Shirt],
  [/power|backup|ups|generator|tv/i, Tv],
  [/biometric|security|cctv/i, ShieldCheck],
  [/bath/i, Sparkles],
];
const amenityIcon = (a: string) => AMENITY_ICONS.find(([re]) => re.test(a))?.[1] ?? Sparkles;

const GENDER_LABEL: Record<MarketingRoom["gender_policy"], string | null> = {
  female: "Female floor",
  male: "Male floor",
  mixed: null,
};

const SAVED_KEY = "stayinn.savedRooms";
function readSaved(): string[] {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

/* ─────────── Gallery lightbox ─────────── */

function Lightbox({ images, index, onClose, onIndex }: { images: string[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index + 1) % images.length);
      if (e.key === "ArrowLeft") onIndex((index - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [index, images.length, onClose, onIndex]);

  return (
    <div className="v2-fade-in fixed inset-0 z-[80] flex flex-col bg-ink-950/95" role="dialog" aria-modal="true" aria-label="Photos">
      <div className="flex items-center justify-between px-5 py-4 text-white">
        <span className="text-[14px] font-medium">
          {index + 1} / {images.length}
        </span>
        <button type="button" onClick={onClose} className="flex size-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Close">
          <X className="size-5" />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={index} src={images[index]} alt="" className="v2-fade-in max-h-full max-w-full rounded-[20px] object-contain" />
        {images.length > 1 ? (
          <>
            <button type="button" onClick={() => onIndex((index - 1 + images.length) % images.length)} className="absolute left-4 flex size-12 items-center justify-center rounded-full bg-white text-ink-950" aria-label="Previous photo">
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" onClick={() => onIndex((index + 1) % images.length)} className="absolute right-4 flex size-12 items-center justify-center rounded-full bg-white text-ink-950" aria-label="Next photo">
              <ChevronRight className="size-5" />
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}

/* ─────────── Seat map (Figma "V2 Seat") ─────────── */

function SeatTile({ seat, selected, onToggle }: { seat: RoomSeat; selected: boolean; onToggle: () => void }) {
  const booked = seat.status !== "available";
  return (
    <button
      type="button"
      disabled={booked}
      onClick={onToggle}
      aria-pressed={selected}
      aria-label={`${seatCode(seat.number)} ${booked ? "booked" : selected ? "selected" : "available"}`}
      className={cn(
        "flex size-[72px] shrink-0 flex-col items-center justify-center gap-2 rounded-[18px] text-[13px] font-medium transition-all duration-300 lg:size-[88px]",
        booked
          ? "cursor-not-allowed bg-line text-ink-300"
          : selected
            ? "scale-[1.02] bg-brand text-white shadow-[0_18px_30px_-12px_rgba(37,99,235,0.6)]"
            : "border border-line bg-white text-ink-950 hover:-translate-y-0.5 hover:border-brand",
      )}
    >
      <BedSingle className="size-5" strokeWidth={1.7} />
      {seatCode(seat.number)}
    </button>
  );
}

function SeatMap({ seats, selected, onToggle }: { seats: RoomSeat[]; selected: number[]; onToggle: (n: number) => void }) {
  const cols: RoomSeat[][] = [];
  seats.forEach((s, i) => {
    const c = Math.floor(i / 2);
    (cols[c] ??= []).push(s);
  });
  // Small rooms (≤4 seats) read best as one row at every width; bunk columns only for big dorms,
  // otherwise a 2-seat room becomes a single tall column in a wide, empty box.
  const singleRow = seats.length <= 4;
  return (
    <div className="rounded-[28px] border border-dashed border-ink-300/60 bg-cloud px-2.5 py-5 lg:px-6 lg:py-6">
      <p className="v2-eyebrow text-center text-ink-500">Window</p>
      {/* One row (mobile, and small rooms on desktop); desktop dorms: bunk columns */}
      <div className={cn("v2-no-scrollbar my-1 overflow-x-auto lg:my-2", !singleRow && "lg:hidden")}>
        {/* py leaves room for the selected seat's shadow, which overflow would otherwise clip */}
        <div className="mx-auto flex w-max gap-3.5 px-2 pt-3 pb-6 lg:gap-6">
          {seats.map((s) => (
            <SeatTile key={s.number} seat={s} selected={selected.includes(s.number)} onToggle={() => onToggle(s.number)} />
          ))}
        </div>
      </div>
      <div className={cn("my-6 hidden flex-wrap justify-center gap-x-[120px] gap-y-6", !singleRow && "lg:flex")}>
        {cols.map((col, i) => (
          <div key={i} className="flex flex-col gap-4">
            {col.map((s) => (
              <SeatTile key={s.number} seat={s} selected={selected.includes(s.number)} onToggle={() => onToggle(s.number)} />
            ))}
          </div>
        ))}
      </div>
      <p className="v2-eyebrow text-center text-ink-500">Door</p>
    </div>
  );
}

/* ─────────── Page ─────────── */

export default function RoomDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <RoomDetail />
    </Suspense>
  );
}

function RoomDetail() {
  const { currency, formatPrice, ready } = useCurrency();
  const settings = useSiteSettings();
  const params = useParams();
  const searchParams = useSearchParams();
  const id = typeof params.id === "string" ? params.id : params.id?.[0];
  const stay = useMemo(() => parseStaySearch(searchParams), [searchParams]);

  const [room, setRoom] = useState<MarketingRoom | null>(null);
  const [loading, setLoading] = useState(true);
  const [similar, setSimilar] = useState<MarketingRoom[]>([]);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);
  const [saved, setSaved] = useState(false);

  const [moveIn, setMoveIn] = useState(() => stay?.checkIn ?? todayIsoDate());
  const [months, setMonths] = useState(() => {
    const m = Number(searchParams.get("months"));
    if (m >= 1) return m;
    if (stay) return Math.max(1, Math.round(nightsBetween(stay.checkIn, stay.checkOut) / 30));
    return 3;
  });
  const [seatCount, setSeatCount] = useState(stay?.seats ?? 1);
  const [seats, setSeats] = useState<RoomSeat[] | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const dateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!id || !ready) {
      if (!id) setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      const data = await fetchRoomById(id, currency);
      if (!cancelled) {
        setRoom(data);
        setLoading(false);
      }
    })();
    fetchRooms({ limit: 12, currency })
      .then((list) => !cancelled && setSimilar(list.filter((r) => r.id !== id).slice(0, 3)))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [id, currency, ready]);

  useEffect(() => {
    if (id) setSaved(readSaved().includes(id));
  }, [id]);

  // Live seat availability for the chosen stay window.
  useEffect(() => {
    if (!room) return;
    let cancelled = false;
    fetchRoomSeats(room.id, { moveIn, months })
      .then((res) => {
        if (cancelled) return;
        setSeats(res.seats);
        setSelected((prev) => {
          const free = res.seats.filter((s) => s.status === "available").map((s) => s.number);
          const kept = prev.filter((n) => free.includes(n));
          const want = Math.min(Math.max(1, seatCount), free.length);
          const extra = free.filter((n) => !kept.includes(n)).slice(0, Math.max(0, want - kept.length));
          return [...kept, ...extra].slice(0, want).sort((a, b) => a - b);
        });
      })
      .catch(() => !cancelled && setSeats(null));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.id, moveIn, months]);

  const freeSeats = useMemo(() => (seats ? seats.filter((s) => s.status === "available").map((s) => s.number) : null), [seats]);
  const maxSeats = freeSeats ? freeSeats.length : room?.beds_available ?? 1;
  const count = seats ? selected.length : Math.min(seatCount, maxSeats);

  const toggleSeat = useCallback((n: number) => {
    setSelected((prev) => {
      const next = prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n].sort((a, b) => a - b);
      setSeatCount(Math.max(1, next.length));
      return next;
    });
  }, []);

  const step = (delta: number) => {
    if (!freeSeats) {
      setSeatCount((c) => Math.min(maxSeats, Math.max(1, c + delta)));
      return;
    }
    setSelected((prev) => {
      let next = prev;
      if (delta > 0) {
        const add = freeSeats.find((n) => !prev.includes(n));
        if (add != null) next = [...prev, add].sort((a, b) => a - b);
      } else if (prev.length > 1) {
        next = prev.slice(0, -1);
      }
      setSeatCount(Math.max(1, next.length));
      return next;
    });
  };

  if (loading) {
    return (
      <div className="v2 min-h-screen bg-white">
        <SiteHeader />
        <div className="mx-auto max-w-[1440px] px-5 py-10 lg:px-16">
          <div className="h-5 w-48 animate-pulse rounded bg-cloud" />
          <div className="mt-6 h-12 w-2/3 animate-pulse rounded-xl bg-cloud" />
          <div className="mt-8 grid h-[520px] gap-4 lg:grid-cols-2">
            <div className="animate-pulse rounded-[28px] bg-cloud" />
            <div className="hidden flex-col gap-4 lg:flex">
              <div className="flex-1 animate-pulse rounded-[28px] bg-cloud" />
              <div className="flex-1 animate-pulse rounded-[28px] bg-cloud" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!id || !room || !isRoomListedOnSite(room)) {
    const full = Boolean(room);
    return (
      <div className="v2 flex min-h-screen flex-col bg-white">
        <SiteHeader />
        <div className="flex flex-1 items-center justify-center p-10 text-center">
          <div>
            <h1 className="font-display text-[40px] font-semibold tracking-[-1px]">{full ? "Fully booked" : "Room not found"}</h1>
            <p className="mx-auto mt-3 mb-8 max-w-md text-ink-500">
              {full ? `${room?.title} has no free seats right now. Check back later or browse other rooms.` : "The room you're looking for doesn't exist."}
            </p>
            <div className="flex justify-center">
              <PillLink href="/rooms">{full ? "See rooms with seats free" : "Browse all rooms"}</PillLink>
            </div>
          </div>
        </div>
        <SiteFooter />
      </div>
    );
  }

  const gallery = room.images.length > 0 ? room.images : [room.img];
  const gender = GENDER_LABEL[room.gender_policy];
  const seatLabels = selected.map(seatCode).join(", ");
  const rent = room.price * count;
  const security = securityDepositForSeats(count, currency);
  const checkOut = checkOutForMonths(moveIn, months);

  const bookingQuery = new URLSearchParams({
    roomId: room.id,
    checkIn: moveIn,
    checkOut,
    seats: String(Math.max(1, count)),
    months: String(months),
  });
  if (seats && selected.length) bookingQuery.set("beds", selected.join(","));
  const bookingHref = `/booking?${bookingQuery.toString()}`;

  const goodToKnow = [
    "Pay nothing online — we confirm via WhatsApp or phone",
    "Valid CNIC or student ID required at check-in",
    `Check-in from ${formatTime24h(settings.checkInTime)} · check-out by ${formatTime24h(settings.checkOutTime)}`,
    settings.quietHoursStart && settings.quietHoursEnd ? `Quiet hours ${formatTime24h(settings.quietHoursStart)} – ${formatTime24h(settings.quietHoursEnd)}` : null,
  ].filter(Boolean) as string[];

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: room!.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {
      /* cancelled */
    }
  }
  function toggleSave() {
    const list = readSaved();
    const next = list.includes(room!.id) ? list.filter((x) => x !== room!.id) : [...list, room!.id];
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {
      /* private mode */
    }
    setSaved(next.includes(room!.id));
    toast.success(next.includes(room!.id) ? "Saved to this device" : "Removed from saved");
  }

  return (
    <div className="v2 min-h-screen bg-white pb-[90px] lg:pb-0">
      <SiteHeader />

      {/* Title */}
      <section className="mx-auto hidden max-w-[1440px] px-5 pt-14 lg:block lg:px-16">
        <nav className="v2-rise flex items-center gap-2 text-[14px] text-ink-500" aria-label="Breadcrumb">
          <Link href="/rooms" className="hover:text-ink-950">
            Rooms
          </Link>
          <span>/</span>
          <span className="text-brand">{room.title}</span>
        </nav>
        <h1 className="v2-rise font-display mt-5 text-[48px] leading-[1.1] font-semibold tracking-[-1px] text-ink-950" style={{ ["--v2-delay" as string]: "60ms" }}>
          {roomTitle(room)}
          <span className="sr-only"> — {room.type} hostel room in Lahore</span>
        </h1>
        <div className="v2-rise mt-5 flex items-center justify-between" style={{ ["--v2-delay" as string]: "120ms" }}>
          <div className="flex flex-wrap gap-2">
            <Chip icon={<Users strokeWidth={1.8} />}>{room.type}</Chip>
            {gender ? <Chip icon={<Home strokeWidth={1.8} />}>{gender}</Chip> : null}
            <Chip tone="blue">
              {room.beds_available} of {room.beds_total} seats left
            </Chip>
          </div>
          <div className="flex gap-6 text-[14px] font-medium text-ink-950">
            <button type="button" onClick={share} className="inline-flex items-center gap-1.5 hover:text-brand">
              <Share2 className="size-4" /> Share
            </button>
            <button type="button" onClick={toggleSave} className="inline-flex items-center gap-1.5 hover:text-brand">
              <Heart className={cn("size-4", saved && "fill-red-500 text-red-500")} /> {saved ? "Saved" : "Save"}
            </button>
          </div>
        </div>
      </section>

      {/* Gallery desktop */}
      <section className="mx-auto hidden max-w-[1440px] px-16 pt-8 lg:block">
        <div className={cn("v2-rise grid h-[520px] gap-4", gallery.length > 1 ? "grid-cols-2" : "grid-cols-1")} style={{ ["--v2-delay" as string]: "180ms" }}>
          <button type="button" onClick={() => setLightbox(0)} className="group overflow-hidden rounded-[28px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={gallery[0]} alt={room.title} className="size-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
          </button>
          {gallery.length > 1 ? (
            <div className="flex min-h-0 flex-col gap-4">
              {gallery.slice(1, 3).map((g, i) => (
                <button key={g + i} type="button" onClick={() => setLightbox(i + 1)} className="group relative min-h-0 flex-1 overflow-hidden rounded-[28px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g} alt="" className="size-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
                  {i === Math.min(1, gallery.length - 2) ? (
                    <span className="v2-glass absolute right-5 bottom-5 inline-flex items-center gap-3 rounded-full py-1.5 pr-1.5 pl-5 text-[13px] font-medium text-white">
                      View all {gallery.length} photos
                      <span className="flex size-[34px] items-center justify-center rounded-full bg-white text-ink-950">
                        <ArrowRight className="size-[15px]" />
                      </span>
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* Gallery mobile */}
      <section className="relative h-[360px] overflow-hidden sm:h-[440px] lg:hidden">
        <div
          className="v2-no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto"
          onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        >
          {gallery.map((g, i) => (
            <button key={g + i} type="button" onClick={() => setLightbox(i)} className="h-full w-full shrink-0 snap-start">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g} alt={i === 0 ? room.title : ""} className="size-full object-cover" />
            </button>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/40 to-transparent" />
        <div className="absolute inset-x-5 bottom-5 flex items-center justify-between">
          <div className="flex gap-1.5">
            {gallery.slice(0, 6).map((_, i) => (
              <span key={i} className={cn("h-1.5 rounded-full transition-all", i === slide ? "w-6 bg-brand" : "w-1.5 bg-white/70")} />
            ))}
          </div>
          <span className="v2-glass rounded-full px-3.5 py-2 text-[13px] text-white">
            {slide + 1} / {gallery.length}
          </span>
        </div>
      </section>

      {/* Body */}
      <section className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-10 px-5 pt-6 pb-16 lg:grid-cols-[1fr_420px] lg:gap-16 lg:px-16 lg:pt-14 lg:pb-[120px]">
        <div className="flex min-w-0 flex-col gap-10 lg:gap-14">
          {/* Mobile title */}
          <div className="flex flex-col gap-3.5 lg:hidden">
            <div className="flex flex-wrap gap-2">
              <Chip icon={<Users strokeWidth={1.8} />}>{room.type}</Chip>
              <Chip tone="blue">{room.beds_available === 1 ? "1 seat left" : `${room.beds_available} seats left`}</Chip>
              {gender ? <Chip icon={<Home strokeWidth={1.8} />}>{gender}</Chip> : null}
            </div>
            <p role="heading" aria-level={1} className="font-display text-[30px] leading-[1.15] font-semibold tracking-[-0.6px]">{roomTitle(room)}</p>
          </div>

          {room.desc_html || room.desc.trim() ? (
          <Reveal>
            <h2 className="font-display hidden text-[36px] font-semibold tracking-[-0.6px] lg:block">Overview</h2>
            {room.desc_html ? (
              <RoomDescription html={room.desc_html} />
            ) : (
              <p className="mt-3 max-w-[780px] text-[16px] leading-[1.65] whitespace-pre-line text-ink-500 lg:mt-5 lg:text-[18px]">{room.desc}</p>
            )}
          </Reveal>
          ) : null}

          {room.amenities.length ? (
            <Reveal>
              <h2 className="font-display text-[24px] font-semibold tracking-[-0.4px] lg:text-[36px] lg:tracking-[-0.6px]">In this room</h2>
              <div className="mt-4 grid grid-cols-2 gap-2.5 lg:mt-6 lg:grid-cols-4 lg:gap-4">
                {room.amenities.map((a) => {
                  const Icon = amenityIcon(a);
                  return (
                    <div key={a} className="flex items-center gap-2.5 rounded-[16px] bg-cloud px-3.5 py-3.5 text-[13px] font-medium text-ink-950 lg:flex-col lg:items-start lg:gap-3 lg:rounded-[24px] lg:p-5 lg:text-[15px]">
                      <Icon className="size-[18px] lg:size-6" strokeWidth={1.7} />
                      {a}
                    </div>
                  );
                })}
              </div>
            </Reveal>
          ) : null}

          {seats && seats.length ? (
            <Reveal>
              <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2 className="font-display text-[24px] font-semibold tracking-[-0.4px] lg:text-[36px] lg:tracking-[-0.6px]">Choose your seats</h2>
                  <p className="mt-2 text-[14px] text-ink-500 lg:text-[16px]">Tap seats to select — book one or more in the same room.</p>
                </div>
                <div className="hidden items-center gap-4 text-[13px] text-ink-500 lg:flex">
                  <span className="flex items-center gap-2"><span className="size-3.5 rounded-[4px] border border-line bg-white" /> Available</span>
                  <span className="flex items-center gap-2"><span className="size-3.5 rounded-[4px] bg-brand" /> Selected</span>
                  <span className="flex items-center gap-2"><span className="size-3.5 rounded-[4px] bg-line" /> Booked</span>
                </div>
              </div>
              <div className="mt-5">
                <SeatMap seats={seats} selected={selected} onToggle={toggleSeat} />
              </div>
              <p className="mt-3 text-[13px] text-ink-500">
                Seats shown for {formatMoveInLabel(moveIn)} · {months} {months === 1 ? "month" : "months"}.
              </p>
            </Reveal>
          ) : null}

          <Reveal>
            <h2 className="font-display text-[24px] font-semibold tracking-[-0.4px] lg:text-[36px] lg:tracking-[-0.6px]">Good to know</h2>
            <CheckList className="mt-5" items={goodToKnow} />
          </Reveal>
        </div>

        {/* Booking card */}
        <aside className="hidden lg:block">
          <div className="v2-rise sticky top-28 rounded-[28px] border border-line bg-white p-7 shadow-[var(--shadow-elevate)]" style={{ ["--v2-delay" as string]: "240ms" }}>
            <p className="flex items-baseline gap-2">
              <span className="font-display text-[36px] leading-none font-semibold tracking-[-0.6px]">{formatPrice(room.price)}</span>
              <span className="text-[16px] text-ink-500">/ seat / month</span>
            </p>
            <div className="mt-6 grid grid-cols-2 gap-2.5">
              <label className="relative flex cursor-pointer items-center gap-3 rounded-[18px] border border-line px-4 py-3.5 hover:border-ink-300">
                <Calendar className="size-5 shrink-0" strokeWidth={1.7} />
                <span className="flex min-w-0 flex-col">
                  <span className="v2-eyebrow text-[11px] text-ink-500">Move-in</span>
                  <span className="truncate text-[15px] font-semibold">{formatMoveInLabel(moveIn).replace(/^\w+, /, "")}</span>
                </span>
                <input
                  ref={dateRef}
                  type="date"
                  min={todayIsoDate()}
                  value={moveIn}
                  onChange={(e) => setMoveIn(clampMoveInDate(e.target.value || todayIsoDate()))}
                  onClick={() => {
                    try {
                      dateRef.current?.showPicker();
                    } catch {
                      /* older browsers */
                    }
                  }}
                  className="absolute inset-0 cursor-pointer opacity-0"
                  aria-label="Move-in date"
                />
              </label>
              <V2Select
                value={String(months)}
                options={[...new Set([...STAY_OPTIONS, months])].sort((x, y) => x - y).map((m) => ({ value: String(m), label: `${m} ${m === 1 ? "month" : "months"}` }))}
                onChange={(v) => setMonths(Number(v))}
                title="Length of stay"
              >
                <button type="button" aria-label="Length of stay" className="group flex items-center gap-3 rounded-[18px] border border-line px-4 py-3.5 text-left hover:border-ink-300 data-[state=open]:border-brand">
                  <Clock className="size-5 shrink-0" strokeWidth={1.7} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="v2-eyebrow text-[11px] text-ink-500">Stay</span>
                    <span className="text-[15px] font-semibold">
                      {months} {months === 1 ? "month" : "months"}
                    </span>
                  </span>
                </button>
              </V2Select>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-[18px] border border-line px-4 py-3.5">
              <span className="flex flex-col">
                <span className="v2-eyebrow text-[11px] text-ink-500">Seats</span>
                <span className="text-[15px] font-semibold">{seats && selected.length ? `${seatLabels} selected` : `${count} ${count === 1 ? "seat" : "seats"}`}</span>
              </span>
              <span className="flex items-center gap-3">
                <button type="button" onClick={() => step(-1)} disabled={count <= 1} className="flex size-9 items-center justify-center rounded-full border border-line hover:border-ink-950 disabled:opacity-40" aria-label="Fewer seats">
                  <Minus className="size-4" />
                </button>
                <span className="w-4 text-center text-[22px] font-semibold">{count}</span>
                <button type="button" onClick={() => step(1)} disabled={count >= maxSeats} className="flex size-9 items-center justify-center rounded-full border border-line hover:border-ink-950 disabled:opacity-40" aria-label="More seats">
                  <Plus className="size-4" />
                </button>
              </span>
            </div>
            <dl className="mt-6 flex flex-col gap-3 text-[16px]">
              <div className="flex justify-between">
                <dt className="text-ink-500">
                  {formatPrice(room.price)} × {count} {count === 1 ? "seat" : "seats"}
                </dt>
                <dd className="font-semibold">{formatPrice(rent)} / mo</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-500">Security deposit (at check-in)</dt>
                <dd className="font-semibold">{formatPrice(security)}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-line pt-4">
                <dt className="font-medium text-ink-950">Due online today</dt>
                <dd className="font-display text-[22px] font-semibold text-brand">{formatPrice(0)}</dd>
              </div>
            </dl>
            <PillLink href={bookingHref} block className="mt-6">
              Request booking
            </PillLink>
            <p className="mt-4 text-center text-[14px] leading-[1.55] text-ink-500">Pay nothing online — we&apos;ll confirm via WhatsApp or phone.</p>
          </div>
        </aside>
      </section>

      <RoomReviewsSection roomId={room.id} roomTitle={room.title} />

      {similar.length ? (
        <section className="bg-sky">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-[88px] lg:gap-12 lg:px-16 lg:py-[120px]">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-[34px] leading-[1.05] font-semibold tracking-[-1px] lg:text-[64px] lg:tracking-[-1.5px]">
                You may <span className="text-brand lg:text-[80px] lg:tracking-[-2px]">also like.</span>
              </h2>
              <span className="hidden sm:block">
                <PillLink href="/rooms" variant="outline">
                  All rooms
                </PillLink>
              </span>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3 lg:gap-6">
              {similar.map((r, i) => (
                <Reveal key={r.id} delay={i * 90}>
                  <RoomCard room={r} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Mobile sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-line bg-white/95 px-5 py-4 backdrop-blur-xl lg:hidden">
        <div className="flex min-w-0 flex-col">
          <span className="font-display text-[22px] leading-tight font-semibold tracking-[-0.3px]">{formatPrice(rent)} / mo</span>
          <span className="truncate text-[13px] text-ink-500">
            {count} {count === 1 ? "seat" : "seats"}
            {seatLabels ? ` (${seatLabels})` : ""} · {formatPrice(0)} due online
          </span>
        </div>
        <PillLink href={bookingHref} size="md" className="py-1.5 text-[15px]">
          Request
        </PillLink>
      </div>

      {lightbox != null ? <Lightbox images={gallery} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} /> : null}

      <SiteFooter />
    </div>
  );
}

/**
 * Rich room description (Markdown → safe HTML from the API). Long copy is collapsed behind
 * "Read full description" — the full text stays in the DOM, so search engines still index it.
 */
function RoomDescription({ html }: { html: string }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(0);
  const [collapsed, setCollapsed] = useState(460);

  // Measure the real content height so max-height can animate smoothly both ways.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => {
      setFull(el.scrollHeight);
      setCollapsed(window.innerWidth >= 1024 ? 520 : 460);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [html]);

  const long = full > collapsed + 80;

  const btnRef = useRef<HTMLButtonElement>(null);
  const toggle = () => {
    if (open) {
      // Collapsing shrinks the text above the button. Keep the button pinned where the reader
      // clicked it (adjust scroll every frame while the height animates) so nothing jumps.
      const btn = btnRef.current;
      const anchor = btn?.getBoundingClientRect().top ?? 0;
      const start = performance.now();
      const pin = () => {
        if (!btn) return;
        const drift = btn.getBoundingClientRect().top - anchor;
        if (Math.abs(drift) >= 1) window.scrollBy(0, drift);
        if (performance.now() - start < 650) requestAnimationFrame(pin);
      };
      requestAnimationFrame(pin);
    }
    setOpen((v) => !v);
  };

  return (
    <div className="mt-3 max-w-[780px] lg:mt-5">
      <div className="relative">
        <div
          ref={boxRef}
          id="room-description"
          style={long ? { maxHeight: open ? full : collapsed } : undefined}
          className={cn(
            "overflow-hidden text-[16px] leading-[1.65] text-ink-500 transition-[max-height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:text-[18px]",
            "[&>*+*]:mt-3 [&_a]:text-brand [&_a]:underline-offset-2 hover:[&_a]:underline [&_strong]:font-semibold [&_strong]:text-ink-950 [&_em]:italic",
            "[&_h2]:font-display [&_h3]:font-display [&_h4]:font-display [&_h2]:text-ink-950 [&_h3]:text-ink-950 [&_h4]:text-ink-950 [&_h2]:font-semibold [&_h3]:font-semibold [&_h4]:font-semibold",
            "[&_h2]:text-[22px] [&_h3]:text-[20px] [&_h4]:text-[18px] lg:[&_h2]:text-[26px] lg:[&_h3]:text-[24px] lg:[&_h4]:text-[20px] [&_h2]:tracking-[-0.3px] [&_h3]:tracking-[-0.3px] [&_h2]:leading-[1.25] [&_h3]:leading-[1.25]",
            "[&>h2]:mt-8 [&>h3]:mt-8 [&>h4]:mt-6 [&>h2:first-child]:mt-0 [&>h3:first-child]:mt-0",
            "[&_ul]:pl-5 [&_ol]:pl-5 [&_ul]:list-disc [&_ol]:list-decimal [&_li]:pl-1 [&_li+li]:mt-1.5 [&_li::marker]:text-brand",
            "[&_blockquote]:border-l-[3px] [&_blockquote]:border-brand [&_blockquote]:bg-cloud [&_blockquote]:rounded-r-[14px] [&_blockquote]:py-3 [&_blockquote]:pr-4 [&_blockquote]:pl-5 [&_blockquote]:text-ink-950 [&>blockquote]:my-6",
            "[&_hr]:my-6 [&_hr]:border-line [&_code]:rounded [&_code]:bg-cloud [&_code]:px-1",
          )}
          dangerouslySetInnerHTML={{ __html: html }}
        />
        {/* Fade sits over the text (no layout change), and just fades in/out. */}
        {long ? (
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white via-white/85 to-transparent transition-opacity duration-500",
              open ? "opacity-0" : "opacity-100",
            )}
          />
        ) : null}
      </div>
      {long ? (
        <button
          ref={btnRef}
          type="button"
          aria-expanded={open}
          aria-controls="room-description"
          onClick={toggle}
          className="mt-4 inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-5 text-[15px] font-medium text-ink-950 transition-colors hover:border-ink-950"
        >
          {open ? "Show less" : "Read full description"}
          <ChevronDown className={cn("size-4 transition-transform duration-300", open && "rotate-180")} />
        </button>
      ) : null}
    </div>
  );
}
