"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useReduce } from "@/components/shared/use-reduce";
import type Lenis from "lenis";
import { getLenis, onLenis, scrollToY } from "./lenis-driver";
import { headerOffset } from "./smooth-scroll";
import { skins, type SkinName } from "./skins";

/** Asks the scrollbar to measure the page again, after something (a pinned scene) changed its length. */
export const remeasureScrollbar = () => window.dispatchEvent(new Event("adn:scrollbar-measure"));

/** A mouse, and room for it. Touch screens and small windows keep the native scrollbar. */
const WIDE = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";
const subscribeWide = (fn: () => void) => {
  const mq = window.matchMedia(WIDE);
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
};
const useWide = () => useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

/** The page's scrollbar: it follows the scroll position, measures the page, and handles dragging and track clicks.
    The skin only decides how it looks.

    Scrolling never renders React and never reads layout. The position comes from Lenis's own scroll event (or, without
    Lenis, one read per frame), and only the thumb's transform is written, only when it moved. Reading
    `window.scrollY` after the page has written styles makes the browser restyle the whole page on the spot, which on
    Version 6 cost more than the 3D scene. The page is measured (React renders) only on load and resize. */
export function CustomScrollbar({ skin }: { skin: SkinName }) {
  const wide = useWide();
  if (!wide) return null;
  return <Engine name={skin} />;
}

function Engine({ name }: { name: SkinName }) {
  const skin = skins[name];
  const Render = skin.Render;
  const reduce = useReduce();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLElement | null>(null);
  const m = useRef({ max: 1, trackH: 0, thumbH: 0, y: Number.NaN, scroll: 0, scrolling: false, frame: 0, idle: 0 as ReturnType<typeof setTimeout> | 0 });
  const [place, setPlace] = useState({ top: 0, bottom: 0, thumbH: 0 });

  // Hide the native scrollbar only while this one is on screen.
  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-custom-scrollbar", name);
    return () => document.documentElement.removeAttribute("data-custom-scrollbar");
  }, [name]);

  /** Moves the thumb to match a scroll position. Half-pixel steps; nothing is written when it hasn't moved. */
  const paint = useCallback((scroll: number) => {
    const s = m.current;
    s.scroll = scroll;
    const y = Math.round(clamp(scroll / s.max) * (s.trackH - s.thumbH) * 2) / 2;
    if (y === s.y) return;
    if (!thumb.current?.isConnected) thumb.current = root.current?.querySelector<HTMLElement>("[data-sb-thumb]") ?? null;
    if (!thumb.current) return;
    s.y = y;
    thumb.current.style.transform = `translate3d(0, ${y}px, 0)`;
  }, []);

  const measure = useCallback(() => {
    const s = m.current;
    const vh = window.innerHeight;
    const doc = document.documentElement.scrollHeight;
    s.max = Math.max(doc - vh, 1);
    // Below the sticky header, and stopping above the version switcher.
    const top = Math.round(headerOffset() + 12);
    const switcher = document.querySelector<HTMLElement>("nav[aria-label='Design version']")?.getBoundingClientRect();
    const bottom = Math.round(switcher && switcher.height ? vh - switcher.top + 12 : 16);
    s.trackH = Math.max(vh - top - bottom, 0);
    // The thumb's size shows how much of the page fits on screen.
    s.thumbH = Math.round(clamp(s.trackH * (vh / doc), skin.min, s.trackH * skin.maxShare));
    setPlace({ top, bottom, thumbH: s.thumbH });
    s.y = Number.NaN;
    paint(window.scrollY);
  }, [skin, paint]);

  // Measure on load, on resize, when the page's height changes, and on a new page.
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
  }, [measure, pathname]);

  // Follow the scroll position.
  useEffect(() => {
    const s = m.current;
    // "Scrolling" shows the Pill; set once when scrolling starts, cleared a moment after it stops.
    const moving = () => {
      if (!s.scrolling) {
        s.scrolling = true;
        root.current?.setAttribute("data-scrolling", "");
      }
      clearTimeout(s.idle);
      s.idle = setTimeout(() => {
        s.scrolling = false;
        root.current?.removeAttribute("data-scrolling");
      }, 1200);
    };
    // With Lenis: its scroll value, inside its own frame (it reports keyboard and native scrolls too).
    let detach = () => {};
    const attach = (lenis: Lenis | null) => {
      detach();
      detach = lenis ? lenis.on("scroll", (l: Lenis) => { paint(l.scroll); moving(); }) : () => {};
    };
    attach(getLenis());
    const stopWatching = onLenis(attach);
    // Without Lenis: one read per frame, before anything on the page writes.
    const onScroll = () => {
      if (getLenis()) return;
      s.frame ||= requestAnimationFrame(() => {
        s.frame = 0;
        paint(window.scrollY);
      });
      moving();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      detach();
      stopWatching();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(s.frame);
      clearTimeout(s.idle);
    };
  }, [paint]);

  /* Drag the thumb, or press the track to go to that point. Wheel, keys and Page Up/Down are the page's own. */
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const s = m.current;
    const el = root.current!;
    const run = Math.max(s.trackH - s.thumbH, 1);
    e.preventDefault();
    if (!(e.target as Element).closest("[data-sb-thumb]")) {
      scrollToY(clamp((e.clientY - el.getBoundingClientRect().top - s.thumbH / 2) / run) * s.max);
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

  return (
    <div
      ref={root}
      aria-hidden
      data-skin={name}
      data-reduce={reduce || undefined}
      onPointerDown={onPointerDown}
      style={{ top: place.top, bottom: place.bottom, "--sb-h": `${place.thumbH}px` } as React.CSSProperties}
      className={cn("group/sb fixed right-0 z-[35] touch-none select-none print:hidden", skin.root)}
    >
      <Render />
    </div>
  );
}
