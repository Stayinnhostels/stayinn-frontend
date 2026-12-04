"use client";

import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { useCurrency } from "@/components/currency-provider";
import type { MarketingRoom } from "@/lib/rooms-api";
import { cn } from "@/lib/utils";

export function availabilityLabel(room: Pick<MarketingRoom, "beds_available" | "capacity" | "beds_total">) {
  const free = room.beds_available;
  const total = Math.max(room.beds_total || room.capacity || 1, 1);
  if (free <= 0) return "Full";
  if (total === 1 || free >= total) return "Available";
  return free === 1 ? "1 seat left" : `${free} seats left`;
}

export function roomTitle(room: Pick<MarketingRoom, "title" | "room_number">) {
  return room.room_number != null ? `${room.room_number} · ${room.title}` : room.title;
}

/** Figma "V2 Room Card": photo on top, details below. Hover: photo zooms, amenities reveal, arrow turns blue. */
export function RoomCard({
  room,
  href,
  className,
  height = "lg",
}: {
  room: MarketingRoom;
  href?: string;
  className?: string;
  height?: "lg" | "md";
}) {
  const { formatPrice } = useCurrency();
  const amenities = room.amenities.slice(0, 3);
  return (
    <Link
      href={href ?? `/room/${room.id}`}
      className={cn(
        "v2-room-card group relative flex flex-col overflow-hidden rounded-[28px] border border-line bg-white transition-[box-shadow,transform] duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-elevate)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/25",
        height === "lg" ? "h-[460px] lg:h-[540px]" : "h-[440px] lg:h-[540px]",
        className,
      )}
    >
      <div className="relative min-h-0 flex-1 overflow-hidden bg-cloud">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={room.img} alt={room.title} loading="lazy" className="v2-room-img absolute inset-0 size-full object-cover" />
        <div className="absolute inset-x-[19px] top-[19px] flex items-center justify-between gap-2">
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-white py-[9px] pr-4 pl-3.5 text-[13px] leading-[1.25] font-medium whitespace-nowrap text-ink-700">
            <Users className="size-4" strokeWidth={1.8} />
            {room.type}
          </span>
          <span className="min-w-0 truncate rounded-full bg-brand-100 px-4 py-[9px] text-[13px] leading-[1.25] font-medium whitespace-nowrap text-ink-950">
            {room.badge || availabilityLabel(room)}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-3 bg-white px-6 pt-5 pb-6">
        <h3 title={roomTitle(room)} className="font-display line-clamp-2 text-[24px] leading-[1.2] font-semibold tracking-[-0.3px] text-ink-950 lg:text-[28px]">
          {roomTitle(room)}
        </h3>
        {amenities.length ? (
          <div className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-500 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100">
            <div className="flex gap-2 overflow-hidden">
              {amenities.map((a) => (
                <span key={a} className="rounded-full border border-line bg-white px-4 py-[9px] text-[13px] leading-[1.25] font-medium whitespace-nowrap text-ink-700">
                  {a}
                </span>
              ))}
            </div>
          </div>
        ) : null}
        <div className="flex items-center justify-between border-t border-line pt-3.5">
          <div className="flex flex-col">
            <span className="text-[13px] leading-[1.25] font-medium text-ink-500">From / seat / month</span>
            <span className="text-[22px] leading-[1.3] font-semibold tracking-[-0.3px] text-ink-950">{formatPrice(room.price)}</span>
          </div>
          <span className="flex size-[52px] items-center justify-center rounded-full bg-brand-100 text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
            <ArrowRight className="size-5 transition-transform duration-300 group-hover:-rotate-45" strokeWidth={2} />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function RoomCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex h-[460px] flex-col overflow-hidden rounded-[28px] border border-line bg-white lg:h-[540px]", className)}>
      <div className="flex-1 animate-pulse bg-cloud" />
      <div className="space-y-4 p-6">
        <div className="h-7 w-3/4 animate-pulse rounded-lg bg-cloud" />
        <div className="h-px bg-line" />
        <div className="flex items-center justify-between">
          <div className="h-10 w-28 animate-pulse rounded-lg bg-cloud" />
          <div className="size-[52px] animate-pulse rounded-full bg-cloud" />
        </div>
      </div>
    </div>
  );
}
