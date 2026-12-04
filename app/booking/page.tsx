"use client";

import { WhatsAppIcon } from "@/components/whatsapp-link";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Calendar,
  Check,
  ChevronDown,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Tag,
  Users,
  X,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useAuth } from "@/lib/auth-context";
import { useCurrency } from "@/components/currency-provider";
import { useSiteSettings } from "@/components/site-settings-provider";
import { Eyebrow, FieldShell, PillButton, PillLink, fieldInputClass } from "@/components/v2/ui";
import { checkOutForMonths, formatMoveInLabel } from "@/components/v2/home/home-hero";
import { V2Select, type V2Option } from "@/components/v2/select";
import { getApiBaseUrl } from "@/lib/api-client";
import { BOOKING_RULES_DEFAULTS } from "@/lib/booking-rules";
import { fetchRooms, formatSeatsFree, seatCode, type MarketingRoom } from "@/lib/rooms-api";
import { createBookingApi, type BookingContact, type BookingResult } from "@/lib/bookings-api";
import { validateCouponApi, type ValidateCouponResult } from "@/lib/coupons-api";
import { formatPhoneForDisplay, resolvePropertyContact } from "@/lib/property-contact";
import { securityDepositForSeats } from "@/lib/security-deposit";
import { resolveMapOpenUrl } from "@/lib/map-embed";
import { addDaysIso, clampMoveInDate, nightsBetween, parseStaySearch, todayIsoDate } from "@/lib/stay-dates";
import { cn } from "@/lib/utils";

const NIGHT_PRESETS = [1, 2, 3, 4, 5, 6, 7, 10, 14, 21, 30];
const MONTH_OPTIONS = [1, 2, 3, 6, 12];
const SEAT_HINTS = ["Just me", "Me + 1", "Small group", "Whole room"];

function nightOptions(minStay: number, maxStay: number) {
  const inRange = NIGHT_PRESETS.filter((n) => n >= minStay && n <= maxStay);
  if (inRange.length > 0) return inRange;
  return Array.from({ length: maxStay - minStay + 1 }, (_, i) => minStay + i).slice(0, 12);
}

/* ─────────── Step indicator ─────────── */

function Steps({ step }: { step: 1 | 2 | 3 }) {
  const items = ["Room & seats", "Your details", "Confirmation"];
  return (
    <>
      <div className="hidden items-center gap-4 lg:flex">
        {items.map((label, i) => {
          const n = i + 1;
          const done = n < step;
          const active = n === step;
          return (
            <div key={label} className="flex items-center gap-4">
              {i > 0 ? <span className="h-px w-12 bg-line" /> : null}
              <span
                className={cn(
                  "inline-flex items-center gap-3 rounded-full py-2 pr-5 pl-2 text-[15px] font-medium transition-colors",
                  active ? "bg-ink-950 text-white" : done ? "bg-cloud text-ink-950" : "bg-cloud text-ink-300",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full text-[13px] font-semibold",
                    done || active ? "bg-brand text-white" : "bg-line text-ink-500",
                  )}
                >
                  {done ? <Check className="size-4" strokeWidth={2.5} /> : n}
                </span>
                {label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="lg:hidden">
        <div className="flex justify-between text-[13px] font-medium">
          <span>
            Step {step} of 3 · {items[step - 1]}
          </span>
          <span className="text-brand">{Math.round((step / 3) * 100)}%</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-brand transition-[width] duration-700" style={{ width: `${(step / 3) * 100}%` }} />
        </div>
      </div>
    </>
  );
}

/* ─────────── Success (step 3) ─────────── */

function BookingSuccessView({
  booking,
  formatPrice,
  payAtCheckIn,
  stayLabel,
  refCode,
  hasContact,
  contact,
  phoneDisplay,
}: {
  booking: BookingResult;
  formatPrice: (n: number) => string;
  payAtCheckIn: number;
  stayLabel: string;
  refCode: string;
  hasContact: boolean;
  contact: ReturnType<typeof resolvePropertyContact>;
  phoneDisplay: string | null;
}) {
  const { hotelName, fullAddress, address, city, country, mapUrl } = useSiteSettings();
  const addressLine = fullAddress || [address, city, country].filter(Boolean).join(", ");
  const mapHref = addressLine ? resolveMapOpenUrl(mapUrl, addressLine) : null;

  const rows: [string, string][] = [
    ["Room", `${booking.room_title ?? "Room"} · ${booking.seats_booked} seat${booking.seats_booked === 1 ? "" : "s"}`],
    ["Stay", stayLabel],
    ["Move-in", formatMoveInLabel(booking.move_in)],
    ["Pay at check-in", formatPrice(payAtCheckIn)],
    ["Reference", `#${refCode}`],
  ];

  return (
    <div className="v2 flex min-h-screen flex-col bg-white">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-5 pt-8 pb-20 lg:px-16 lg:pt-16">
        <Steps step={3} />
        <div className="mx-auto mt-10 w-full max-w-[560px] text-center lg:mt-16">
          <div className="v2-rise mx-auto flex size-16 items-center justify-center rounded-full bg-mint text-wa">
            <Check className="size-8" strokeWidth={2.5} />
          </div>
          <h1 className="v2-rise font-display mt-6 text-[36px] leading-[1.1] font-semibold tracking-[-1px] lg:text-[48px]" style={{ ["--v2-delay" as string]: "80ms" }}>
            Request <span className="text-brand">received.</span>
          </h1>
          <p className="v2-rise mt-3 text-[16px] leading-[1.65] text-ink-500" style={{ ["--v2-delay" as string]: "140ms" }}>
            Your seat is held as pending. Message or call us to confirm — nothing was charged online.
          </p>

          <dl className="v2-rise mt-8 rounded-[28px] border border-line p-6 text-left" style={{ ["--v2-delay" as string]: "200ms" }}>
            {rows.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 border-b border-line py-3 last:border-0">
                <dt className="text-ink-500">{k}</dt>
                <dd className={cn("text-right font-semibold", k === "Reference" && "font-mono text-[13px] tracking-wide")}>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[13px] text-ink-500">
            Confirmation emailed to <span className="font-medium text-ink-950">{booking.guest_email}</span>
          </p>

          {addressLine && mapHref ? (
            <a
              href={mapHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex items-start gap-3 rounded-[24px] bg-sun px-5 py-4 text-left transition-transform hover:-translate-y-0.5"
            >
              <MapPin className="mt-0.5 size-5 shrink-0 text-brand" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{hotelName}</span>
                <span className="mt-0.5 block text-[14px] text-ink-500">{addressLine}</span>
                <span className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-brand">
                  Open in Google Maps <ExternalLink className="size-3" />
                </span>
              </span>
            </a>
          ) : null}

          <div className="mt-6 flex flex-col gap-2.5">
            {hasContact && contact.whatsapp_url ? (
              <PillLink href={contact.whatsapp_url} target="_blank" block>
                {`WhatsApp${contact.whatsappDisplay ? ` · ${contact.whatsappDisplay}` : ""}`}
              </PillLink>
            ) : null}
            {hasContact && phoneDisplay && contact.phoneTel ? (
              <PillLink href={`tel:${contact.phoneTel}`} variant="outline" block>
                {`Call ${phoneDisplay}`}
              </PillLink>
            ) : null}
            {!hasContact ? (
              <PillLink href="/contact" variant="outline" block>
                Contact us
              </PillLink>
            ) : null}
            <PillLink href="/account/bookings" variant="dark" block>
              View in my account
            </PillLink>
            <Link href="/rooms" className="mt-2 text-[14px] font-medium text-ink-500 hover:text-ink-950">
              Browse more rooms
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

/* ─────────── Small select styled like the V2 input ─────────── */

function SelectField({
  label,
  icon,
  value,
  display,
  onChange,
  options,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  display: string;
  onChange: (v: string) => void;
  options: V2Option[];
}) {
  return (
    <V2Select value={value} options={options} onChange={onChange} title={label}>
      <button
        type="button"
        aria-label={label}
        className="group flex min-h-[67px] w-full min-w-0 items-center gap-3.5 rounded-[18px] border border-line bg-white px-[18px] py-3 text-left transition-[border-color,box-shadow] duration-200 hover:border-ink-300 data-[state=open]:border-brand data-[state=open]:shadow-[0_0_0_4px_rgba(37,99,235,0.08)]"
      >
        <span className="flex size-5 shrink-0 items-center justify-center text-ink-700 [&>svg]:size-5">{icon}</span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="v2-eyebrow text-[11px] text-ink-500">{label}</span>
          <span className="flex items-center justify-between gap-2 text-[15px] font-semibold text-ink-950">
            <span className="truncate">{display}</span>
            <ChevronDown className="size-4 shrink-0 text-ink-500 transition-transform group-data-[state=open]:rotate-180" />
          </span>
        </span>
      </button>
    </V2Select>
  );
}

/* ─────────── Form ─────────── */

function BookingForm() {
  const { user } = useAuth();
  const { currency, formatPrice, ready } = useCurrency();
  const settings = useSiteSettings();
  const searchParams = useSearchParams();
  const roomIdFromQuery = searchParams.get("roomId") ?? undefined;
  const stayFromQuery = useMemo(() => parseStaySearch(searchParams), [searchParams]);
  const monthsFromQuery = Number(searchParams.get("months")) || null;
  const bedsFromQuery = useMemo(
    () =>
      (searchParams.get("beds") ?? "")
        .split(",")
        .map((n) => Number.parseInt(n, 10))
        .filter((n) => n > 0),
    [searchParams],
  );

  const [rooms, setRooms] = useState<MarketingRoom[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [selectedId, setSelectedId] = useState<string>("");
  const [seats, setSeats] = useState(1);
  const [beds, setBeds] = useState<number[]>([]);
  const [stayUnit, setStayUnit] = useState<"month" | "night">("month");
  const [months, setMonths] = useState(1);
  const [monthsToPay, setMonthsToPay] = useState(1);
  const [nights, setNights] = useState(4);
  const [minStay, setMinStay] = useState(BOOKING_RULES_DEFAULTS.minStay);
  const [maxStay, setMaxStay] = useState(BOOKING_RULES_DEFAULTS.maxStay);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ booking: BookingResult; contact: BookingContact } | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<ValidateCouponResult | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [moveIn, setMoveIn] = useState(() => todayIsoDate());
  const [residentType, setResidentType] = useState<"student" | "employee">("student");
  const [agreed, setAgreed] = useState(false);
  const dateRef = useRef<HTMLInputElement>(null);

  // If the tab stays open past midnight, bump a stale “today” selection forward.
  useEffect(() => {
    const id = window.setInterval(() => {
      setMoveIn((prev) => clampMoveInDate(prev));
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!ready) return;
    (async () => {
      setLoadingRooms(true);
      try {
        const [list, settingsRes] = await Promise.all([
          fetchRooms({ limit: 100, currency }),
          fetch(`${getApiBaseUrl()}/api/v1/settings/public`).then((r) => r.json()),
        ]);
        if (settingsRes?.success && settingsRes.settings) {
          const min = Number(settingsRes.settings.minStay) || BOOKING_RULES_DEFAULTS.minStay;
          const max = Number(settingsRes.settings.maxStay) || BOOKING_RULES_DEFAULTS.maxStay;
          setMinStay(min);
          setMaxStay(max);
          setNights((n) => Math.min(Math.max(n, min), max));
        }
        setRooms(list);
        const initial = roomIdFromQuery && list.some((r) => r.id === roomIdFromQuery) ? roomIdFromQuery : list[0]?.id ?? "";
        setSelectedId(initial);
        const room = list.find((r) => r.id === initial);
        if (room) setSeats(1);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load rooms");
      } finally {
        setLoadingRooms(false);
      }
    })();
  }, [roomIdFromQuery, currency, ready]);

  useEffect(() => {
    if (!stayFromQuery) return;
    setMoveIn(stayFromQuery.checkIn);
    setSeats(stayFromQuery.seats);
    const nights = nightsBetween(stayFromQuery.checkIn, stayFromQuery.checkOut);
    if (nights < 1) return;
    if (monthsFromQuery) {
      setStayUnit("month");
      setMonths(monthsFromQuery);
      setMonthsToPay(1);
    } else if (nights <= maxStay) {
      setStayUnit("night");
      setNights(Math.min(Math.max(nights, minStay), maxStay));
    } else {
      setStayUnit("month");
      const monthsCount = Math.max(1, Math.ceil(nights / 30));
      setMonths(monthsCount);
      setMonthsToPay(Math.min(monthsCount, 1));
    }
  }, [stayFromQuery, minStay, maxStay, monthsFromQuery]);

  const room = useMemo(() => rooms.find((r) => r.id === selectedId), [rooms, selectedId]);

  useEffect(() => {
    if (room) setSeats((s) => Math.min(Math.max(1, s), room.beds_available));
  }, [room?.id, room?.beds_available]);

  // Beds picked on the room page travel with the booking only while they still match.
  useEffect(() => {
    if (room && room.id === roomIdFromQuery && bedsFromQuery.length && bedsFromQuery.length === seats) setBeds(bedsFromQuery);
    else setBeds([]);
  }, [room, roomIdFromQuery, bedsFromQuery, seats]);

  const isNightStay = stayUnit === "night";
  const nightlyRate = room?.visitor_nightly_rate_pkr ?? 1500;
  const listTotal = room ? (isNightStay ? nightlyRate * seats * nights : room.price * seats * months) : 0;
  const discountAmount = appliedCoupon?.discount_amount ?? 0;
  const rentTotalDue = appliedCoupon?.total_amount ?? listTotal;
  const securityDeposit = !isNightStay && room ? securityDepositForSeats(seats, currency) : 0;
  const rentPayNow = isNightStay ? rentTotalDue : months > 0 ? Math.round((rentTotalDue / months) * monthsToPay * 100) / 100 : 0;
  const payNowAmount = rentPayNow + securityDeposit;
  const grandTotalDue = rentTotalDue + securityDeposit;
  const availableNights = useMemo(() => nightOptions(minStay, maxStay), [minStay, maxStay]);

  useEffect(() => {
    setMonthsToPay((prev) => Math.min(Math.max(1, prev), months));
  }, [months]);

  useEffect(() => {
    setAppliedCoupon(null);
    setCouponError(null);
  }, [room?.id, seats, months, monthsToPay, nights, stayUnit, currency]);

  const applyCoupon = async () => {
    if (!room || !couponInput.trim()) return;
    setCouponError(null);
    setValidatingCoupon(true);
    try {
      const result = await validateCouponApi({
        code: couponInput.trim(),
        room_id: room.id,
        seats_booked: seats,
        stay_unit: stayUnit,
        ...(isNightStay ? { nights } : { months }),
        currency,
      });
      setAppliedCoupon(result);
      setCouponInput(result.coupon.code);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err instanceof Error ? err.message : "Invalid coupon");
    } finally {
      setValidatingCoupon(false);
    }
  };

  const clearCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError(null);
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!room) return;
    if (couponInput.trim() && !appliedCoupon) {
      setError("Please apply your promo code before submitting, or clear the code field.");
      return;
    }
    if (!agreed) {
      setError("Please agree to the Booking Rules and Terms & Conditions.");
      return;
    }
    const fd = new FormData(e.currentTarget);
    const moveInDate = clampMoveInDate(String(fd.get("moveIn") ?? moveIn));
    if (moveInDate !== moveIn) setMoveIn(moveInDate);
    if (!moveInDate || moveInDate < todayIsoDate()) {
      setError(
        isNightStay
          ? "Check-in date must be today or a future date — past dates are not allowed."
          : "Move-in date must be today or a future date — past dates are not allowed.",
      );
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const cnic = String(fd.get("cnic") ?? "").trim();
      const result = await createBookingApi({
        room_id: room.id,
        seats_booked: seats,
        stay_unit: stayUnit,
        ...(isNightStay ? { nights } : { months, months_to_pay: monthsToPay }),
        move_in: moveInDate,
        guest_name: String(fd.get("fullName") ?? ""),
        guest_email: String(fd.get("email") ?? ""),
        guest_phone: String(fd.get("phone") ?? ""),
        notes: String(fd.get("notes") ?? "") || undefined,
        coupon_code: appliedCoupon?.coupon.code,
        currency,
        ...(cnic ? { guest_cnic: cnic } : {}),
        resident_type: residentType,
        ...(beds.length === seats ? { seat_label: beds.map((n) => `Bed ${n}`).join(", ") } : {}),
      });
      setSuccess({ booking: result.booking, contact: result.contact });
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    const { booking, contact: apiContact } = success;
    const contact = resolvePropertyContact(apiContact);
    const phoneDisplay = contact.phone ? formatPhoneForDisplay(contact.phone) : null;
    const hasContact = Boolean(contact.whatsapp_url || contact.phoneTel);
    const payAtCheckIn = (booking.amount_paid_upfront ?? booking.total_amount) + (booking.security_amount ?? 0);
    const stayLabel =
      booking.stay_unit === "night" && booking.nights
        ? `${booking.nights} night${booking.nights === 1 ? "" : "s"}`
        : `${booking.months} month${booking.months === 1 ? "" : "s"}`;
    const ref = booking.id.slice(-8).toUpperCase();

    return (
      <BookingSuccessView
        booking={booking}
        formatPrice={formatPrice}
        payAtCheckIn={payAtCheckIn}
        stayLabel={stayLabel}
        refCode={ref}
        hasContact={hasContact}
        contact={contact}
        phoneDisplay={phoneDisplay}
      />
    );
  }

  const stayText = isNightStay ? `${nights} night${nights === 1 ? "" : "s"}` : `${months} month${months === 1 ? "" : "s"}`;
  const bedText = beds.length ? beds.map(seatCode).join(", ") : null;
  const roomName = room ? (room.room_number != null ? `${room.room_number} · ${room.title}` : room.title) : "";
  const phoneDisplay = settings.phone ? formatPhoneForDisplay(settings.phone) : "";

  return (
    <div className="v2 min-h-screen bg-white pb-[90px] lg:pb-0">
      <SiteHeader />

      <section className="mx-auto max-w-[1440px] px-5 pt-7 pb-6 lg:px-16 lg:pt-[72px] lg:pb-14">
        <div className="v2-rise hidden lg:block">
          <Eyebrow>Booking</Eyebrow>
        </div>
        <h1 className="v2-rise font-display text-[32px] leading-[1.08] font-semibold tracking-[-1px] text-ink-950 lg:mt-9 lg:text-[64px] lg:tracking-[-1.5px]" style={{ ["--v2-delay" as string]: "60ms" }}>
          Book your <span className="text-brand lg:text-[92px] lg:leading-[0.98] lg:tracking-[-2px]">seat(s).</span>
          <span className="sr-only"> at Stay Inn Hostels, Lahore</span>
        </h1>
        <p className="v2-rise mt-3 max-w-[600px] text-[16px] leading-[1.65] text-ink-500 lg:mt-7 lg:text-[18px]" style={{ ["--v2-delay" as string]: "120ms" }}>
          Choose how many seats you need in a room. Pay nothing online — we&apos;ll confirm via WhatsApp or phone.
        </p>
        <div className="v2-rise mt-4 lg:mt-10" style={{ ["--v2-delay" as string]: "180ms" }}>
          <Steps step={2} />
        </div>
      </section>

      {loadingRooms ? (
        <div className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-8 px-5 pb-24 lg:grid-cols-[1fr_440px] lg:px-16">
          <div className="h-[640px] animate-pulse rounded-[32px] bg-cloud" />
          <div className="hidden h-[520px] animate-pulse rounded-[32px] bg-cloud lg:block" />
        </div>
      ) : !room ? (
        <div className="mx-auto max-w-[1440px] px-5 py-16 text-center lg:px-16">
          <p className="text-ink-500">No rooms available to book right now.</p>
          <div className="mt-6 flex justify-center">
            <PillLink href="/rooms">View rooms</PillLink>
          </div>
        </div>
      ) : (
        <section className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-8 px-5 pb-24 lg:grid-cols-[1fr_440px] lg:px-16 lg:pb-[120px]">
          {/* Mobile selected room */}
          <div className="flex items-center gap-3 rounded-[24px] bg-sky p-2.5 pr-5 lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={room.img} alt="" className="size-[60px] rounded-[16px] object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold">{roomName}</p>
              <p className="truncate text-[13px] text-ink-500">
                {bedText ? `Seats ${bedText} · ` : ""}
                {formatPrice(room.price * seats)} / mo
              </p>
            </div>
            <Link href={`/room/${room.id}`} className="text-[13px] font-medium text-brand">
              Edit
            </Link>
          </div>

          <form id="booking-form" onSubmit={onSubmit} className="v2-rise flex flex-col gap-8 rounded-[32px] border-line lg:border lg:p-10" style={{ ["--v2-delay" as string]: "220ms" }}>
            {/* Seats */}
            <div>
              <h2 className="font-display text-[24px] font-semibold tracking-[-0.4px] lg:text-[36px] lg:tracking-[-0.6px]">How many seats do you need?</h2>
              <div className="mt-4 grid grid-cols-2 gap-2.5 lg:mt-7 lg:grid-cols-4 lg:gap-3">
                {[1, 2, 3, 4].map((n) => {
                  const disabled = n > room.beds_available;
                  const on = seats === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSeats(n)}
                      aria-pressed={on}
                      className={cn(
                        "flex flex-col items-start gap-1 rounded-[20px] px-4 py-3.5 text-left transition-all duration-300 lg:rounded-[24px] lg:px-5 lg:py-5",
                        on ? "bg-ink-950 text-white shadow-[0_18px_30px_-14px_rgba(7,9,12,0.55)]" : "bg-cloud text-ink-950 hover:bg-line/70",
                        disabled && "cursor-not-allowed opacity-40 hover:bg-cloud",
                      )}
                    >
                      <span className={cn("font-display text-[34px] leading-none font-semibold lg:text-[52px]", on && "text-brand-400")}>{n}</span>
                      <span className={cn("text-[13px]", on ? "text-white/85" : "text-ink-500")}>{SEAT_HINTS[n - 1]}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-[13px] text-ink-500">
                {formatSeatsFree(room.beds_available)} in this room
                {bedText ? ` · chosen on the room plan: ${bedText}` : ""}
              </p>
            </div>

            {/* Room & stay */}
            <div className="flex flex-col gap-3.5 border-t border-line pt-8">
              <h2 className="font-display text-[24px] font-semibold tracking-[-0.4px] lg:text-[28px]">Room &amp; stay</h2>
              <SelectField
                label="Room"
                icon={<Users />}
                value={selectedId}
                display={`${roomName} — ${formatSeatsFree(room.beds_available)}`}
                onChange={(v) => {
                  setSelectedId(v);
                  const r = rooms.find((x) => x.id === v);
                  if (r) setSeats(1);
                }}
                options={rooms.map((r) => ({
                  value: r.id,
                  label: r.room_number != null ? `${r.room_number} · ${r.title}` : r.title,
                  hint: `${r.type} · ${formatSeatsFree(r.beds_available)} · ${formatPrice(r.price)} / seat`,
                }))}
              />
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div className="grid grid-cols-2 gap-1 rounded-[18px] bg-cloud p-1">
                  {(["month", "night"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setStayUnit(u)}
                      className={cn("rounded-[14px] py-3 text-[14px] font-semibold transition-all", stayUnit === u ? "bg-white text-ink-950 shadow-sm" : "text-ink-500")}
                    >
                      {u === "month" ? "Monthly stay" : "Short visit"}
                    </button>
                  ))}
                </div>
                {isNightStay ? (
                  <SelectField label="Nights" icon={<Clock />} value={String(nights)} display={`${nights} ${nights === 1 ? "night" : "nights"}`} onChange={(v) => setNights(Number(v))}
                    options={availableNights.map((n) => ({ value: String(n), label: `${n} ${n === 1 ? "night" : "nights"}` }))}
                  />
                ) : (
                  <SelectField
                    label="Length of stay"
                    icon={<Clock />}
                    value={String(months)}
                    display={`${months} ${months === 1 ? "month" : "months"}`}
                    onChange={(v) => {
                      const next = Number(v);
                      setMonths(next);
                      setMonthsToPay((p) => Math.min(p, next));
                    }}
                    options={[...new Set([...MONTH_OPTIONS, months])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: `${m} ${m === 1 ? "month" : "months"}` }))}
                  />
                )}
              </div>
              {!isNightStay && months > 1 ? (
                <SelectField
                  label="Pay at check-in (months of rent)"
                  icon={<Calendar />}
                  value={String(monthsToPay)}
                  display={`${monthsToPay} ${monthsToPay === 1 ? "month" : "months"} — ${formatPrice((listTotal / months) * monthsToPay)}`}
                  onChange={(v) => setMonthsToPay(Number(v))}
                  options={Array.from({ length: months }, (_, i) => i + 1).map((m) => ({
                    value: String(m),
                    label: `${m} ${m === 1 ? "month" : "months"} — ${formatPrice((listTotal / months) * m)}`,
                    hint: m < months ? `${formatPrice(rentTotalDue - (rentTotalDue / months) * m)} rent due later` : "Full stay paid at check-in",
                  }))}
                />
              ) : null}
              <p className="text-[13px] leading-[1.6] text-ink-500">
                {isNightStay
                  ? `${formatPrice(nightlyRate)} per seat per night · seat booked for ${stayText} only · full stay amount due at check-in.`
                  : `Seat reserved for the full ${months}-month stay. Refundable security deposit: ${formatPrice(securityDeposit)} — collected once at check-in.`}
              </p>
            </div>

            {/* Details */}
            <div className="flex flex-col gap-3.5 border-t border-line pt-8">
              <h2 className="font-display text-[24px] font-semibold tracking-[-0.4px] lg:text-[36px] lg:tracking-[-0.6px]">Your details</h2>
              <div className="mt-2 grid gap-3.5 sm:grid-cols-2">
                <FieldShell label="Full name" icon={<Users />} htmlFor="fullName">
                  <input id="fullName" name="fullName" required maxLength={80} placeholder="Ayesha Khan" defaultValue={user?.fullName ?? ""} key={`name-${user?.id ?? "guest"}`} className={fieldInputClass} autoComplete="name" />
                </FieldShell>
                <FieldShell label="Phone / WhatsApp" icon={<Phone />} htmlFor="phone">
                  <input id="phone" name="phone" type="tel" required maxLength={20} placeholder="+92 3XX XXX XXXX" className={fieldInputClass} autoComplete="tel" />
                </FieldShell>
                <FieldShell label="Email" icon={<Mail />} htmlFor="email">
                  <input id="email" name="email" type="email" required maxLength={120} placeholder="you@example.com" defaultValue={user?.email ?? ""} key={`email-${user?.id ?? "guest"}`} className={fieldInputClass} autoComplete="email" />
                </FieldShell>
                <FieldShell label="CNIC / Student ID" icon={<ShieldCheck />} htmlFor="cnic">
                  <input id="cnic" name="cnic" maxLength={30} placeholder="XXXXX-XXXXXXX-X" className={fieldInputClass} />
                </FieldShell>
                <FieldShell label={isNightStay ? "Check-in date" : "Move-in date"} icon={<Calendar />} htmlFor="moveIn" className="relative">
                  <span className="text-[15px] font-semibold text-ink-950">{formatMoveInLabel(moveIn)}</span>
                  <input
                    ref={dateRef}
                    id="moveIn"
                    name="moveIn"
                    type="date"
                    required
                    min={todayIsoDate()}
                    value={moveIn}
                    onClick={() => {
                      try {
                        dateRef.current?.showPicker();
                      } catch {
                        /* unsupported */
                      }
                    }}
                    onChange={(e) => {
                      const next = e.target.value;
                      if (!next) {
                        setMoveIn(todayIsoDate());
                        return;
                      }
                      const clamped = clampMoveInDate(next);
                      setMoveIn(clamped);
                      if (clamped !== next.slice(0, 10)) {
                        setError(
                          isNightStay
                            ? "Check-in cannot be in the past. Please choose today or a later date."
                            : "Move-in cannot be in the past. Please choose today or a later date.",
                        );
                      } else {
                        setError(null);
                      }
                    }}
                    onBlur={() => setMoveIn((prev) => clampMoveInDate(prev))}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  />
                </FieldShell>
                {/* Length of stay is chosen above — show the resulting move-out date instead of repeating it. */}
                <FieldShell label={isNightStay ? "Check-out" : "Move-out"} icon={<Clock />}>
                  <span className="text-[15px] font-semibold text-ink-950">
                    {formatMoveInLabel(isNightStay ? addDaysIso(moveIn, nights) : checkOutForMonths(moveIn, months))} · {stayText}
                  </span>
                </FieldShell>
              </div>
              <FieldShell label="Notes (optional)" htmlFor="notes">
                <input id="notes" name="notes" maxLength={500} placeholder="Any special requests" className={fieldInputClass} />
              </FieldShell>

              <div className="mt-3">
                <p className="v2-eyebrow text-ink-500">I am a</p>
                <div className="mt-3 inline-grid grid-cols-2 gap-1 rounded-full bg-cloud p-1">
                  {(
                    [
                      ["student", "Student"],
                      ["employee", "Working professional"],
                    ] as const
                  ).map(([v, l]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setResidentType(v)}
                      aria-pressed={residentType === v}
                      className={cn("rounded-full px-4 py-3 text-[14px] font-medium whitespace-nowrap transition-all sm:px-6 sm:text-[15px]", residentType === v ? "bg-white text-ink-950 shadow-sm" : "text-ink-500")}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              {/* Promo */}
              <div className="mt-3">
                <p className="v2-eyebrow flex items-center gap-2 text-ink-500">
                  <Tag className="size-3.5" /> Promo code
                </p>
                <div className="mt-3 flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value.toUpperCase());
                      if (appliedCoupon) setAppliedCoupon(null);
                      setCouponError(null);
                    }}
                    placeholder="e.g. WELCOME10"
                    disabled={Boolean(appliedCoupon)}
                    className="min-w-0 flex-1 rounded-full border border-line px-5 py-3 font-mono text-[14px] uppercase outline-none focus:border-brand disabled:bg-cloud"
                  />
                  {appliedCoupon ? (
                    <button type="button" onClick={clearCoupon} className="inline-flex items-center gap-1.5 rounded-full border border-line px-5 text-[14px] font-semibold hover:border-ink-950">
                      <X className="size-4" /> Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!couponInput.trim() || validatingCoupon || !room}
                      onClick={() => void applyCoupon()}
                      className="rounded-full bg-ink-950 px-6 text-[14px] font-semibold text-white transition-opacity disabled:opacity-40"
                    >
                      {validatingCoupon ? "Checking…" : "Apply"}
                    </button>
                  )}
                </div>
                {appliedCoupon ? (
                  <p className="mt-2 text-[14px] font-semibold text-wa">
                    {appliedCoupon.coupon.code} applied — you save {formatPrice(appliedCoupon.discount_amount)}
                  </p>
                ) : null}
                {couponError ? <p className="mt-2 text-[14px] font-medium text-red-600">{couponError}</p> : null}
              </div>

              <label className="mt-4 flex cursor-pointer items-start gap-3 text-[15px] text-ink-800">
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="peer sr-only" />
                <span className={cn("mt-0.5 flex size-[22px] shrink-0 items-center justify-center rounded-[6px] transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-brand/20", agreed ? "bg-ink-950 text-white" : "border border-ink-300 bg-white")}>
                  {agreed ? <Check className="size-3.5" strokeWidth={3} /> : null}
                </span>
                <span>
                  I agree to the{" "}
                  <Link href="/booking-rules" target="_blank" className="font-medium underline-offset-2 hover:underline">
                    Booking Rules
                  </Link>{" "}
                  and{" "}
                  <Link href="/terms" target="_blank" className="font-medium underline-offset-2 hover:underline">
                    Terms &amp; Conditions
                  </Link>
                  .
                </span>
              </label>

              {error ? <div className="rounded-[16px] bg-red-50 px-4 py-3 text-[14px] font-medium text-red-700">{error}</div> : null}

              <div className="mt-2 hidden lg:block">
                <PillButton type="submit" block loading={submitting} disabled={submitting || room.beds_available < 1}>
                  {submitting ? "Submitting…" : "Request booking — pay nothing now"}
                </PillButton>
              </div>
            </div>
          </form>

          {/* Summary */}
          <aside className="hidden self-start lg:sticky lg:top-28 lg:block">
            <div className="v2-rise rounded-[32px] border border-line bg-white p-3.5 shadow-[var(--shadow-elevate)]" style={{ ["--v2-delay" as string]: "280ms" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={room.img} alt={room.title} className="h-[220px] w-full rounded-[22px] object-cover" />
              <div className="px-3.5 pt-5 pb-3.5">
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-line py-2 pr-3.5 pl-3 text-[13px] font-medium">
                    <Users className="size-4" strokeWidth={1.8} /> {room.type}
                  </span>
                  <span className="rounded-full bg-brand-100 px-3.5 py-2 text-[13px] font-medium">
                    {bedText ? `Seats ${bedText}` : `${seats} ${seats === 1 ? "seat" : "seats"}`}
                  </span>
                </div>
                <h3 className="font-display mt-4 text-[30px] leading-[1.15] font-semibold tracking-[-0.6px]">{roomName}</h3>
                <dl className="mt-4 flex flex-col gap-3 text-[15px]">
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-500">
                      {isNightStay ? `${formatPrice(nightlyRate)} × ${seats} × ${nights} night(s)` : `${formatPrice(room.price)} × ${seats} seat${seats === 1 ? "" : "s"}`}
                    </dt>
                    <dd className="font-semibold">{isNightStay ? formatPrice(listTotal) : `${formatPrice(room.price * seats)} / mo`}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-500">{isNightStay ? "Check-in" : "Move-in"}</dt>
                    <dd className="font-semibold">
                      {formatMoveInLabel(moveIn).replace(/^\w+, /, "")} · {stayText}
                    </dd>
                  </div>
                  {discountAmount > 0 && appliedCoupon ? (
                    <div className="flex justify-between gap-3 text-wa">
                      <dt>
                        Coupon ({appliedCoupon.coupon.code}){appliedCoupon.coupon.discount_type === "percent" ? ` −${appliedCoupon.coupon.discount_value}%` : ""}
                      </dt>
                      <dd className="font-semibold">−{formatPrice(discountAmount)}</dd>
                    </div>
                  ) : null}
                  {!isNightStay && securityDeposit > 0 ? (
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-500">Security deposit</dt>
                      <dd className="font-semibold">{formatPrice(securityDeposit)}</dd>
                    </div>
                  ) : null}
                  {!isNightStay && monthsToPay < months ? (
                    <div className="flex justify-between gap-3 text-[13px] text-ink-500">
                      <dt>Rent due later</dt>
                      <dd>{formatPrice(rentTotalDue - rentPayNow)}</dd>
                    </div>
                  ) : null}
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-500">Pay at check-in</dt>
                    <dd className="font-semibold">{formatPrice(payNowAmount)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                    <dt className="font-medium text-ink-950">Due online today</dt>
                    <dd className="font-display text-[24px] font-semibold text-brand">{formatPrice(0)}</dd>
                  </div>
                  {!isNightStay && securityDeposit > 0 ? (
                    <p className="text-[12px] leading-[1.5] text-ink-500">
                      Includes refundable security. Grand total if all rent is paid upfront: {formatPrice(grandTotalDue)}.
                    </p>
                  ) : null}
                </dl>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-4 rounded-[28px] bg-sky px-5 py-5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-wa text-white">
                <WhatsAppIcon className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold">Confirmed via WhatsApp or phone</span>
                <span className="block truncate text-[14px] text-ink-500">
                  {phoneDisplay}
                  {settings.officeHours ? ` · ${settings.officeHours.replace(/^.*·\s*/, "")}` : ""}
                </span>
              </span>
            </div>
            <Link href="/rooms" className="mt-5 block text-center text-[14px] font-medium text-ink-500 hover:text-ink-950">
              ← Browse other rooms
            </Link>
          </aside>
        </section>
      )}

      {/* Mobile sticky submit */}
      {room ? (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-line bg-white/95 px-5 py-4 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col">
            <span className="font-display text-[22px] leading-tight font-semibold tracking-[-0.3px]">Request booking</span>
            <span className="text-[13px] text-ink-500">{formatPrice(0)} due online today</span>
          </div>
          <PillButton type="submit" form="booking-form" size="md" loading={submitting} disabled={submitting || room.beds_available < 1} className="py-1.5 text-[15px]">
            Send
          </PillButton>
        </div>
      ) : null}

      <SiteFooter />
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <BookingForm />
    </Suspense>
  );
}
