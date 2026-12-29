"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useReduce } from "@/components/shared/use-reduce";
import { scrollToY } from "./lenis-driver";
import { headerOffset, scrollToElement } from "./smooth-scroll";
import { skinOf, type SkinName, type Placed } from "./skins";

/* ── Section markers ──
   By default the scrollbar finds the page's sections itself: any element with `data-scroll-section="Label"`.
   A page whose sections are not where they sit in the document (a pinned scroll story) hands its own with
   `useScrollMarkers`, and can also say which one is active. */

export type Marker = {
  id: string;
  label: string;
  /** Scroll position where the section starts. */
  y: () => number;
  /** How to go there. Without it the page scrolls to `y`. */
  go?: () => void;
  /** A short note shown with the label, such as the choice made in that chapter. */
  value?: string;
};
export type MarkerSource = { markers: () => Marker[]; active?: number; action?: { label: string; onClick: () => void } };

let source: MarkerSource | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());
const subscribeSource = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};

/** Hands the scrollbar this page's sections. Pass a stable `markers` function (useCallback). */
export function useScrollMarkers(markers: (() => Marker[]) | null, active?: number, action?: MarkerSource["action"]) {
  // The sections themselves: the page is measured again only when these change.
  useEffect(() => {
    if (!markers) return;
    source = { markers, action };
    emit();
    return () => {
      source = null;
      emit();
    };
  }, [markers, action]);
  // Which one is active changes as the page scrolls, and only needs a new render.
  useEffect(() => {
    if (!source || source.markers !== markers || source.active === active) return;
    source = { ...source, active };
    emit();
  }, [markers, active]);
}

/** Asks the scrollbar to measure the page again, after something moved sections without resizing the page. */
export const remeasureScrollbar = () => window.dispatchEvent(new Event("adn:scrollbar-measure"));

/** A mouse, and room for it. Touch screens and small windows keep the native scrollbar. */
const WIDE = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";
const subscribeWide = (fn: () => void) => {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
};
const useWide = () => useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);

function domMarkers(): Marker[] {
  return [...document.querySelectorAll<HTMLElement>("[data-scroll-section]")]
    .filter((el) => el.offsetParent !== null || getComputedStyle(el).position === "fixed")
    .map((el, i) => ({
      id: el.id || `section-${i}`,
      label: el.dataset.scrollSection!,
      y: () => el.getBoundingClientRect().top + window.scrollY - headerOffset() - 12,
      go: () => scrollToElement(el),
    }));
}

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

type Layout = { trackH: number; thumbH: number; top: number; bottom: number; markers: Placed[] };

/** One engine for every version's scrollbar: it reads the scroll position, measures the page, and handles dragging
    and track clicks. The skin only decides how it looks. It writes position into CSS variables each frame
    (transform only, no layout), and React renders only when the page is measured again. */
export function CustomScrollbar({ skin: name }: { skin: SkinName }) {
  const wide = useWide();
  if (!wide) return null;
  return <Engine name={name} />;
}

function Engine({ name }: { name: SkinName }) {
  const skin = skinOf(name);
  const Render = skin.Render;
  const reduce = useReduce();
  const pathname = usePathname();
  const given = useSyncExternalStore(subscribeSource, () => source, () => null);
  const root = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const frames = useRef(new Set<(p: number) => void>());
  const m = useRef({ max: 1, trackH: 0, thumbH: 0, starts: [] as number[], markers: [] as Marker[], lastY: 0, speed: 0, frame: 0, idle: 0 as ReturnType<typeof setTimeout> | 0 });
  const [layout, setLayout] = useState<Layout>({ trackH: 0, thumbH: 0, top: 0, bottom: 0, markers: [] });
  const [detected, setDetected] = useState(-1);
  const [hover, setHover] = useState<{ y: number; label: string } | null>(null);
  const active = given?.active ?? detected;

  // Hide the native scrollbar only while this one is on screen.
  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-custom-scrollbar", name);
    return () => document.documentElement.removeAttribute("data-custom-scrollbar");
  }, [name]);

  const paint = useCallback(function paintFrame() {
    const s = m.current;
    const el = root.current;
    s.frame = 0;
    if (!el) return;
    const y = window.scrollY;
    const p = clamp(y / s.max);
    el.style.setProperty("--sb-p", p.toFixed(4));
    el.style.setProperty("--sb-y", `${(p * (s.trackH - s.thumbH)).toFixed(1)}px`);
    // How fast it is moving, for skins that draw a trail. Eases back to 0 once scrolling stops.
    const step = y - s.lastY;
    s.speed = s.speed * 0.82 + clamp(Math.abs(step) / 50) * 0.18;
    if (step) el.style.setProperty("--sb-dir", step > 0 ? "1" : "-1");
    el.style.setProperty("--sb-v", s.speed.toFixed(3));
    s.lastY = y;
    if (readout.current) readout.current.textContent = `${String(Math.round(p * 100)).padStart(3, "0")}%`;
    frames.current.forEach((fn) => fn(p));
    const at = s.starts.findLastIndex((start) => start <= y + window.innerHeight * 0.35);
    setDetected(at);
    if (s.speed > 0.01) s.frame = requestAnimationFrame(paintFrame);
  }, []);

  const measure = useCallback(() => {
    const s = m.current;
    const el = root.current;
    if (!el) return;
    const vh = window.innerHeight;
    const doc = document.documentElement.scrollHeight;
    s.max = Math.max(doc - vh, 1);
    const top = Math.round(headerOffset() + 12);
    const switcher = document.querySelector<HTMLElement>("nav[aria-label='Design version']")?.getBoundingClientRect();
    const bottom = Math.round(switcher && switcher.height ? vh - switcher.top + 12 : 16);
    const trackH = Math.max(vh - top - bottom, 0);
    const thumbH = Math.round(skin.thumb(trackH, vh / doc));
    s.trackH = trackH;
    s.thumbH = thumbH;
    s.markers = (source ?? { markers: domMarkers }).markers();
    s.starts = s.markers.map((mk) => mk.y());
    const run = trackH - thumbH;
    let last = -Infinity;
    const placed = s.markers.map((mk, i) => {
      const f = clamp(s.starts[i] / s.max);
      // Keep labels from overlapping: each sits at least `gap` below the one before.
      const at = Math.max(f * run + thumbH / 2, last + skin.gap);
      last = at;
      return { id: mk.id, label: mk.label, value: mk.value, f, top: at };
    });
    el.style.setProperty("--sb-h", `${thumbH}px`);
    setLayout({ trackH, thumbH, top, bottom, markers: placed });
    paint();
  }, [skin, paint]);

  // Measure on load, on resize, when the page's height changes, and when the page or its markers change.
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const soon = () => {
      clearTimeout(t);
      t = setTimeout(measure, 60);
    };
    measure();
    const ro = new ResizeObserver(soon);
    ro.observe(document.body);
    window.addEventListener("resize", soon);
    window.addEventListener("adn:scrollbar-measure", soon);
    // Fonts and late content settle in the first moments.
    const late = setTimeout(measure, 600);
    return () => {
      clearTimeout(t);
      clearTimeout(late);
      ro.disconnect();
      window.removeEventListener("resize", soon);
      window.removeEventListener("adn:scrollbar-measure", soon);
    };
  }, [measure, pathname, given?.markers]);

  // Follow the scroll position every frame it changes.
  useEffect(() => {
    const s = m.current;
    const onScroll = () => {
      s.frame ||= requestAnimationFrame(paint);
      const el = root.current;
      if (!el) return;
      el.setAttribute("data-scrolling", "");
      clearTimeout(s.idle);
      s.idle = setTimeout(() => el.removeAttribute("data-scrolling"), 1200);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(s.frame);
      clearTimeout(s.idle);
    };
  }, [paint]);

  const go = useCallback((i: number) => {
    const mk = m.current.markers[i];
    if (!mk) return;
    if (mk.go) mk.go();
    else scrollToY(mk.y());
  }, []);

  /* Drag the thumb, or press the track to go to that point. Wheel, keys and Page Up/Down are the page's own. */
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as Element).closest("button")) return;
    const s = m.current;
    const el = root.current!;
    const rect = el.getBoundingClientRect();
    const run = Math.max(s.trackH - s.thumbH, 1);
    e.preventDefault();
    if (!(e.target as Element).closest("[data-sb-thumb]")) {
      scrollToY(clamp((e.clientY - rect.top - s.thumbH / 2) / run) * s.max);
      return;
    }
    const startY = e.clientY;
    const startScroll = window.scrollY;
    el.setPointerCapture(e.pointerId);
    el.setAttribute("data-dragging", "");
    const move = (ev: PointerEvent) => scrollToY(clamp((startScroll + ((ev.clientY - startY) / run) * s.max) / s.max) * s.max, { immediate: true });
    const up = () => {
      el.removeAttribute("data-dragging");
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!skin.hoverLabel || root.current?.hasAttribute("data-dragging")) return;
    const rect = root.current!.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const f = clamp(y / Math.max(layout.trackH, 1));
    const i = layout.markers.findLastIndex((mk) => mk.f <= f + 0.001);
    setHover(i < 0 ? null : { y, label: layout.markers[i].label });
  };

  const onFrame = useCallback((fn: (p: number) => void) => {
    frames.current.add(fn);
    fn(clamp(window.scrollY / m.current.max));
    return () => void frames.current.delete(fn);
  }, []);

  return (
    <div
      ref={root}
      data-skin={name}
      data-reduce={reduce || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setHover(null)}
      style={{ top: layout.top, bottom: layout.bottom, "--sb-h": `${layout.thumbH}px` } as React.CSSProperties}
      className={cn("group/sb fixed right-0 z-[35] touch-none select-none print:hidden", skin.root)}
    >
      <Render layout={layout} active={active} hover={hover} reduce={reduce} readout={readout} onFrame={onFrame} go={go} action={given?.action} />
    </div>
  );
}
