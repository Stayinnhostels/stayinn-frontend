import type { MetadataRoute } from "next";
import { getApiBaseUrl } from "@/lib/api-client";
import { absoluteUrl } from "@/lib/seo";

// Rebuilt at most hourly so new rooms appear without a redeploy.
export const revalidate = 3600;

/** Only canonical, indexable URLs — never login/account pages or ?query variants. */
const PAGES: { path: string; changeFrequency: "daily" | "weekly" | "monthly" | "yearly"; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/rooms", changeFrequency: "daily", priority: 0.9 },
  { path: "/facilities", changeFrequency: "monthly", priority: 0.8 },
  { path: "/booking", changeFrequency: "monthly", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.7 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
  { path: "/booking-rules", changeFrequency: "monthly", priority: 0.6 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
];

async function roomEntries(): Promise<MetadataRoute.Sitemap> {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/v1/rooms?limit=200`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return [];
    const data = (await res.json()) as { rooms?: { _id?: string; id?: string; status?: string; updatedAt?: string }[] };
    return (data.rooms ?? [])
      .filter((r) => (r._id || r.id) && r.status !== "draft" && r.status !== "maintenance")
      .map((r) => ({
        url: absoluteUrl(`/room/${r._id ?? r.id}`),
        lastModified: r.updatedAt ? new Date(r.updatedAt) : undefined,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      }));
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    // No lastModified on static pages: a fake "now" date teaches Google to ignore lastmod.
    ...PAGES.map((p) => ({ url: absoluteUrl(p.path), changeFrequency: p.changeFrequency, priority: p.priority })),
    ...(await roomEntries()),
  ];
}
