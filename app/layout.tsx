import type { Metadata } from "next";
import { Manrope, Outfit } from "next/font/google";
import type { CSSProperties } from "react";
import "./globals.css";
import { Providers } from "@/components/providers";
import { TAB_LOGO_SRC } from "@/lib/brand-assets";
import { buildThemeCssVars } from "@/lib/site-theme";
import { fetchPublicSiteSettings } from "@/lib/site-settings";

const outfit = Outfit({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-outfit", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-manrope", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchPublicSiteSettings();
  return {
    title: `${settings.hotelName} — ${settings.tagline}`,
    description: settings.description,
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
