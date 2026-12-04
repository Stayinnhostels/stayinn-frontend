import type { Metadata } from "next";

/**
 * One canonical origin for the whole site. The apex domain redirects to www, so every
 * canonical, sitemap entry and Open Graph URL uses www — Google then sees one URL per page.
 * Override with NEXT_PUBLIC_SITE_URL (no trailing slash) if the domain ever changes.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.stayinnhostels.com").replace(/\/+$/, "");

export const SITE_NAME = "Stay Inn Hostels";
export const DEFAULT_OG_IMAGE = "/v2/hero.png";

type PageSeo = {
  /** Full <title>; keep under ~60 characters. */
  title: string;
  /** Meta description; aim for 140–160 characters. */
  description: string;
  /** Path only, e.g. "/rooms". Always the clean URL — never query strings. */
  path: string;
  /** Private / transactional pages: keep out of Google, but let it follow links. */
  noindex?: boolean;
  image?: string;
  keywords?: string[];
};

/** Metadata for one page: unique title + description, self-referencing canonical, OG/Twitter. */
export function pageMetadata({ title, description, path, noindex, image = DEFAULT_OG_IMAGE, keywords }: PageSeo): Metadata {
  const url = path === "/" ? "/" : `/${path.replace(/^\/+|\/+$/g, "")}`;
  return {
    title: { absolute: title },
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_PK",
      url,
      title,
      description,
      images: [image === DEFAULT_OG_IMAGE ? { url: image, width: 1536, height: 1024, alt: title } : { url: image, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** Absolute URL on the canonical origin (for JSON-LD, which needs full URLs). */
export function absoluteUrl(path = "/") {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

/** Serialise JSON-LD safely for a <script> tag. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
