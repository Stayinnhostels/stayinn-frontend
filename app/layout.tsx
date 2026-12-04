import type { Metadata } from "next";
import { Manrope, Outfit } from "next/font/google";
import type { CSSProperties } from "react";
import "./globals.css";
import { Providers } from "@/components/providers";
import { TAB_LOGO_SRC } from "@/lib/brand-assets";
import { buildThemeCssVars } from "@/lib/site-theme";
import { fetchPublicSiteSettings } from "@/lib/site-settings";
import { SITE_URL } from "@/lib/seo";

const outfit = Outfit({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-outfit", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-manrope", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchPublicSiteSettings();
  return {
    // Relative canonicals / OG URLs resolve against the www origin.
    metadataBase: new URL(SITE_URL),
    // Fallback only — every page sets its own title, description and canonical via pageMetadata().
    // No canonical here on purpose: a root canonical would be inherited by pages that forget theirs.
    title: { default: `${settings.hotelName} — Hostel in Lahore for Students & Professionals`, template: `%s | ${settings.hotelName}` },
    description: settings.description,
    applicationName: settings.hotelName,
    // Google Search Console ownership (HTML-tag method). Env var overrides if it ever changes.
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || "ocnpnB_6zxcyRF5B-9P90jbcN0DmRTVSBmF4-ftBuVk",
    },
    formatDetection: { telephone: false, email: false, address: false },
    icons: {
      icon: TAB_LOGO_SRC,
      shortcut: TAB_LOGO_SRC,
      apple: TAB_LOGO_SRC,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteSettings = await fetchPublicSiteSettings();
  const themeStyle = buildThemeCssVars(siteSettings.primaryColor, siteSettings.accentColor) as CSSProperties;

  return (
    <html lang="en" className={`h-full antialiased ${outfit.variable} ${manrope.variable}`} style={themeStyle} suppressHydrationWarning>
      <body className="min-h-full flex flex-col font-[family-name:var(--font-manrope)]" suppressHydrationWarning>
        <Providers initialSiteSettings={siteSettings}>{children}</Providers>
      </body>
    </html>
  );
}
