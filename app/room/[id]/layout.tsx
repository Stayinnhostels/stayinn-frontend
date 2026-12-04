import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getApiBaseUrl } from "@/lib/api-client";
import { mapApiRoomToMarketing, type ApiRoom, type MarketingRoom } from "@/lib/rooms-api";
import { absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ id: string }>; children: React.ReactNode };

/**
 * Server-side room lookup for SEO. Returns "missing" only when the API says the room does
 * not exist (→ real 404, not a "soft 404" in Search Console); network errors fall back to
 * generic metadata so a short API outage never 404s a real room.
 */
async function loadRoom(id: string): Promise<MarketingRoom | "missing" | null> {
  if (!/^[a-f0-9]{24}$/i.test(id)) return "missing";
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/v1/rooms/${encodeURIComponent(id)}`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (res.status === 404 || res.status === 400) return "missing";
    if (!res.ok) return null;
    const data = (await res.json()) as { success?: boolean; room?: ApiRoom };
    return data.success && data.room ? mapApiRoomToMarketing(data.room) : null;
  } catch {
    return null;
  }
}

function roomName(r: MarketingRoom) {
  return r.title;
}

/** Cut at a word boundary so search snippets never end mid-word. */
function clip(text: string, max: number) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

function plain(text: string) {
  return text.replace(/[#*_`>[\]()]/g, "").replace(/\s+/g, " ").trim();
}

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { id } = await params;
  const room = await loadRoom(id);
  if (room === "missing") return { title: "Room not found | Stay Inn Hostels", robots: { index: false, follow: true } };
  if (!room) {
    return pageMetadata({
      title: "Hostel Room in Lahore | Stay Inn Hostels",
      description: "See photos, amenities, available seats and the monthly rent per seat for this Stay Inn Hostels room in Lahore, then book your seat online.",
      path: `/room/${id}`,
    });
  }
  const name = roomName(room);
  const price = room.price_pkr > 0 ? `from Rs ${Math.round(room.price_pkr).toLocaleString("en-PK")} per seat a month` : "with monthly rent per seat";
  const intro = plain(room.desc);
  const description = clip(
    intro
      ? `${room.type} hostel room in Lahore ${price}. ${intro}`
      : `${room.type} hostel room in Lahore ${price}.${room.amenities.length ? ` ${room.amenities.slice(0, 4).join(", ")}.` : ""} See photos and free seats, then book online.`,
    158,
  );
  // Longest brand suffix that still fits ~65 chars, so the room's own words are never cut.
  const title =
    [`${name} | Stay Inn Hostels Lahore`, `${name} | Stay Inn Hostels`, `${name} | Stay Inn`, name].find((t) => t.length <= 65) ??
    clip(name, 64);
  return pageMetadata({
    title,
    description,
    path: `/room/${room.id}`,
    image: /^https?:\/\//.test(room.img) || room.img.startsWith("/") ? room.img : undefined,
  });
}

export default async function RoomLayout({ params, children }: Props) {
  const { id } = await params;
  const room = await loadRoom(id);
  if (room === "missing") notFound();
  const breadcrumb = room
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Rooms", item: absoluteUrl("/rooms") },
          { "@type": "ListItem", position: 3, name: roomName(room), item: absoluteUrl(`/room/${room.id}`) },
        ],
      }
    : null;
  return (
    <>
      {breadcrumb ? <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumb)} /> : null}
      {children}
    </>
  );
}
