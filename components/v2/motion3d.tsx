"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Subtle 3D scroll motion for the landing page.
 * One shared rAF loop updates every registered element directly (no React re-renders).
 * Disabled for prefers-reduced-motion; hover tilt only on fine pointers.
 */

type Updater = (vh: number) => void;
const updaters = new Set<Updater>();
let rafId = 0;
let listening = false;

function frame() {
  rafId = 0;
  const vh = window.innerHeight;
  updaters.forEach((u) => u(vh));
}
function schedule() {
  if (!rafId) rafId = requestAnimationFrame(frame);
}
function register(u: Updater) {
  updaters.add(u);
  if (!listening) {
    listening = true;
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
  }
  schedule();
  return () => {
    updaters.delete(u);
    if (!updaters.size && listening) {
      listening = false;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    }
  };
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Element tilts up from a slight 3D angle and settles flat as it scrolls into view.
 * `from` controls the starting rotateX (deg). Keep small (6–14) for a business site.
 */
export function ScrollTilt({
  children,
  className,
  style,
  from = 10,
  lift = 48,
  delay = 0,
  origin = "center top",
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  from?: number;
  lift?: number;
  /** Stagger as a fraction of the entry distance (0–0.5). */
  delay?: number;
  origin?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reducedMotion()) {
      el.style.opacity = "1";
      return;
    }
    let done = false;
    return register((vh) => {
      if (done) return;
      const r = el.getBoundingClientRect();
      // 0 when the top edge enters the bottom of the viewport, 1 when it reaches ~62% of it.
      const raw = (vh - r.top) / (vh * 0.38);
      const t = ease(clamp((raw - delay) / (1 - delay)));
      el.style.opacity = String(0.2 + t * 0.8);
      el.style.transform = `perspective(1400px) translate3d(0, ${(1 - t) * lift}px, 0) rotateX(${(1 - t) * from}deg) scale(${0.96 + t * 0.04})`;
      if (t >= 1) {
        el.style.transform = "none";
        done = true; // settle once; don't keep animating on scroll back
      }
    });
  }, [from, lift, delay]);
  return (
    <div ref={ref} className={cn("will-change-transform", className)} style={{ opacity: 0.2, transformOrigin: origin, ...style }}>
      {children}
    </div>
  );
}

/**
 * Image (or any layer) moves slower than the page — classic depth parallax.
 * Wrap it in an overflow-hidden frame; the layer is oversized by `scale` to hide edges.
 */
export function Parallax({
  children,
  className,
  speed = 0.12,
  scale = 1.12,
}: {
  children: ReactNode;
  className?: string;
  speed?: number;
  scale?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    return register((vh) => {
      const r = (el.parentElement ?? el).getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      // Never move further than the oversize margin, so the frame edge never shows a gap.
      const room = (r.height * (scale - 1)) / 2;
      const offset = clamp((r.top + r.height / 2 - vh / 2) * -speed, -room, room);
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(${scale})`;
    });
  }, [speed, scale]);
  return (
    <div ref={ref} className={cn("size-full will-change-transform", className)} style={{ transform: `scale(${scale})` }}>
      {children}
    </div>
  );
}

/** Hero exit: content drifts up, fades and tips back slightly as the hero scrolls away. */
export function HeroExit({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    return register((vh) => {
      const y = window.scrollY;
      if (y > vh * 1.2) return;
      const t = ease(clamp(y / (vh * 1.1)));
      el.style.transform = `perspective(1600px) translate3d(0, ${t * -56}px, 0) rotateX(${t * 5}deg) scale(${1 - t * 0.03})`;
      el.style.opacity = String(1 - t * 0.55);
    });
  }, []);
  return (
    <div ref={ref} className={cn("will-change-transform", className)} style={{ transformOrigin: "center bottom" }}>
      {children}
    </div>
  );
}

/** Band zooms forward into place (scale + radius) — used for the closing CTA photo. */
export function ZoomIn({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    return register((vh) => {
      const r = el.getBoundingClientRect();
      const t = ease(clamp((vh - r.top) / (vh * 0.7)));
      el.style.transform = `perspective(1600px) scale(${0.9 + t * 0.1}) rotateX(${(1 - t) * 8}deg)`;
      el.style.opacity = String(0.4 + t * 0.6);
    });
  }, []);
  return (
    <div ref={ref} className={cn("will-change-transform", className)} style={{ transformOrigin: "center top", ...style }}>
      {children}
    </div>
  );
}

/** Pointer-follow tilt (max a few degrees) with a soft light sheen. Fine pointers only. */
export function HoverTilt({ children, className, max = 5 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `perspective(1000px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`;
        el.style.setProperty("--sheen-x", `${(px + 0.5) * 100}%`);
        el.style.setProperty("--sheen-y", `${(py + 0.5) * 100}%`);
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      el.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg)";
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [max]);
  return (
    <div ref={ref} className={cn("v2-tilt group/tilt relative transition-transform duration-300 ease-out", className)}>
      {children}
      <span aria-hidden className="v2-tilt-sheen pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100" />
    </div>
  );
}
