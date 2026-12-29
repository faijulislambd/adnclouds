"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useReduce } from "@/components/shared/use-reduce";
import { scrollToY } from "./lenis-driver";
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

/** The page's scrollbar: it reads the scroll position, measures the page, and handles dragging and track clicks.
    The skin only decides how it looks. Position is written into a CSS variable on each frame the page moves
    (transform only, no layout); React renders only when the page is measured again. */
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
  const m = useRef({ max: 1, trackH: 0, thumbH: 0, frame: 0, idle: 0 as ReturnType<typeof setTimeout> | 0 });
  const [place, setPlace] = useState({ top: 0, bottom: 0, thumbH: 0 });

  // Hide the native scrollbar only while this one is on screen.
  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-custom-scrollbar", name);
    return () => document.documentElement.removeAttribute("data-custom-scrollbar");
  }, [name]);

  const paint = useCallback(() => {
    const s = m.current;
    s.frame = 0;
    root.current?.style.setProperty("--sb-y", `${(clamp(window.scrollY / s.max) * (s.trackH - s.thumbH)).toFixed(1)}px`);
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
    paint();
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

  // Follow the scroll position on every frame it changes.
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
