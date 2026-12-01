"use client";

import { WhatsAppIcon } from "@/components/whatsapp-link";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LogOut, Menu, Phone, User, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { adminHref, dashboardHref } from "@/lib/app-links";
import { loginHref } from "@/lib/auth-redirect";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSiteSettings } from "@/components/site-settings-provider";
import { PillLink } from "@/components/v2/ui";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/rooms", label: "Rooms" },
  { href: "/facilities", label: "Facilities" },
  { href: "/about", label: "About" },
  { href: "/booking-rules", label: "Booking Rules" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
] as const;

/** Pages whose hero is a full-bleed photo: the bar sits on top of it until you scroll. */
const OVERLAY_PATHS = new Set(["/", "/facilities", "/about", "/faq", "/contact", "/booking-rules"]);

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/rooms") return pathname === "/rooms" || pathname.startsWith("/room/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function BrandLogo({ reversed, className }: { reversed?: boolean; className?: string }) {
  const { hotelName } = useSiteSettings();
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={reversed ? "/v2/logo-reversed.svg" : "/v2/logo-brand.svg"}
      alt={hotelName}
      width={190}
      height={48}
      className={cn("block h-10 w-auto sm:h-12", className)}
    />
  );
}

function MobileMenu({
  open,
  onClose,
  signInHref,
}: {
  open: boolean;
  onClose: () => void;
  signInHref: string;
}) {
  const pathname = usePathname();
  const { whatsapp_url, phone } = useSiteSettings();
  const { user } = useAuth();

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;
  const tel = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : null;

  return (
    <div className="v2 fixed inset-0 z-[70] flex flex-col bg-white lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="flex h-20 items-center justify-between px-5">
        <Link href="/" onClick={onClose} aria-label="Home">
          <BrandLogo />
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="flex size-[46px] items-center justify-center rounded-full bg-brand text-white transition-transform active:scale-95"
          aria-label="Close menu"
        >
          <X className="size-5" />
        </button>
      </div>

      <nav className="flex flex-1 flex-col justify-center px-5">
        {NAV.map((n, i) => {
          const active = isActive(pathname, n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              onClick={onClose}
              className="flex items-center gap-4 border-b border-line py-2.5"
              style={{ animation: `v2-menu-in 0.5s cubic-bezier(0.22,1,0.36,1) both`, animationDelay: `${60 + i * 45}ms` }}
            >
              <span className="v2-eyebrow w-[18px] text-brand">{String(i + 1).padStart(2, "0")}</span>
              <span className={cn("font-display text-[28px] font-semibold tracking-[-0.5px]", active ? "text-brand" : "text-ink-950")}>
                {n.label}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-col gap-2.5 px-5 pb-8" style={{ animation: "v2-menu-in 0.5s 0.4s cubic-bezier(0.22,1,0.36,1) both" }}>
        <PillLink href="/booking" block onClick={onClose}>
          Book a seat
        </PillLink>
        {user ? (
          <Link href={dashboardHref()} onClick={onClose} className="rounded-full border border-line py-1.5 text-center text-[15px] font-semibold">
            My account
          </Link>
        ) : (
          <Link href={signInHref} onClick={onClose} className="rounded-full border border-line py-1.5 text-center text-[15px] font-semibold">
            Sign in
          </Link>
        )}
        <div className="flex gap-2 pt-2">
          {whatsapp_url ? (
            <a href={whatsapp_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[13px] font-medium">
              <WhatsAppIcon className="size-4" /> WhatsApp
            </a>
          ) : null}
          {tel ? (
            <a href={tel} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[13px] font-medium">
              <Phone className="size-4" /> Call us
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function SiteHeaderInner() {
  const { user, logout, isAdmin } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const signInHref = loginHref(`${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`);
  const overlayPage = OVERLAY_PATHS.has(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu after navigating (state adjusted during render, no effect needed).
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }

  const overlay = overlayPage && !scrolled;

  return (
    <>
      <header
        className={cn(
          "v2 fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color,height] duration-500",
          overlay
            ? "h-20 border-b border-transparent bg-transparent lg:h-24"
            : "h-[76px] border-b border-line bg-white/90 backdrop-blur-xl lg:h-24",
          !overlay && scrolled && "shadow-[0_10px_30px_-20px_rgba(8,10,13,0.25)] lg:h-[84px]",
        )}
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-6 px-5 lg:px-16">
          <Link href="/" className="shrink-0" aria-label="Home">
            <BrandLogo reversed={overlay} />
          </Link>

          <nav
            className={cn(
              "hidden items-center gap-1 rounded-full p-1.5 transition-colors duration-500 lg:flex",
              overlay ? "v2-glass" : "border border-line bg-cloud",
            )}
          >
            {NAV.map((n) => {
              const active = isActive(pathname, n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn(
                    "rounded-full px-4 py-2.5 text-[13px] leading-[1.25] font-medium transition-colors duration-300",
                    active
                      ? overlay
                        ? "bg-white text-ink-950"
                        : "bg-ink-950 text-white"
                      : overlay
                        ? "text-white hover:bg-white/15"
                        : "text-ink-950 hover:bg-white",
                  )}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-3 lg:gap-5">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "hidden items-center gap-2 rounded-full px-3.5 py-2 text-[15px] font-semibold transition-colors sm:inline-flex",
                      overlay ? "text-white hover:bg-white/15" : "text-ink-950 hover:bg-cloud",
                    )}
                  >
                    <User className="size-4" />
                    {user.fullName.split(" ")[0]}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-bold">{user.email}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={dashboardHref()}>My account</Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link href={adminHref()}>Admin Console</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem asChild>
                    <Link href="/booking">Book a seat</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={async () => {
                      await logout();
                      router.push("/");
                    }}
                  >
                    <LogOut className="size-4" /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                href={signInHref}
                className={cn(
                  "hidden text-[15px] leading-[1.2] font-semibold transition-opacity hover:opacity-70 sm:inline",
                  overlay ? "text-white" : "text-ink-950",
                )}
              >
                Sign in
              </Link>
            )}
            <PillLink href="/booking" size="md" className="hidden sm:inline-flex">
              Book a seat
            </PillLink>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className={cn(
                "flex size-[46px] items-center justify-center rounded-full transition-colors lg:hidden",
                overlay ? "v2-glass text-white" : "bg-ink-950 text-white",
              )}
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} signInHref={signInHref} />
    </>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <>
      <Suspense fallback={null}>
        <SiteHeaderInner />
      </Suspense>
      {OVERLAY_PATHS.has(pathname) ? null : <div aria-hidden className="h-[76px] shrink-0 lg:h-24" />}
    </>
  );
}
