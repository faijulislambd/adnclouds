import { useSyncExternalStore } from "react";
import { motionValue } from "motion/react";
import { scrollToY } from "@/components/shared/scroll/lenis-driver";

export const chapters = [
  { id: "name", label: "Name" },
  { id: "home", label: "Home" },
  { id: "power", label: "Power" },
  { id: "protection", label: "Protection" },
  { id: "launch", label: "Launch" },
] as const;
export type ChapterId = (typeof chapters)[number]["id"];

/** Wide screens with a mouse, where the chapters live in the scrollbar. The same query is the `sb` variant in globals.css. */
const WIDE = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";

/** How much sticky bar sits above the chapters. With a mouse on a wide screen it is the 72px header alone, because
    the chapters live in the scrollbar. Elsewhere it is the 56px compact header plus the 60px chapter line.
    The same values are `--v5-bar` in app/v5/layout.tsx. */
export const bar = () => (window.matchMedia(WIDE).matches ? 72 : 116);

/** Pinned scenes only run where they are comfortable. Everyone else gets the same chapters as a normal page.
    The same query is the `story` variant in globals.css. */
export const STORY = "(min-width: 1024px) and (min-height: 680px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/** How far the security layers have come together: 0 apart, 1 assembled. Stays 1 without the pinned scene. */
export const assembled = motionValue(1);

/** Set by the pinned scene, where an element's place on screen is not its scroll position. */
type Director = { startOf: (id: string) => number | undefined; scrollTo: (y: number) => void };
let director: Director | null = null;
export const setDirector = (d: Director | null) => {
  director = d;
  update();
};

/** Where a section's heading comes into place below the bar: the point "Go to" scrolls to. */
const startOf = (id: string) => {
  const pinned = director?.startOf(id);
  if (pinned !== undefined) return pinned;
  const el = document.getElementById(id);
  return el ? el.getBoundingClientRect().top + window.scrollY - bar() : 0;
};
export const chapterStart = (id: ChapterId) => startOf(id);

/** Where a chapter's stretch of the page begins. The sideways row of products leads into Home, so it counts as Home:
    reading it is no longer the Name chapter. */
export const regionStart = (id: ChapterId) => startOf(id === "home" ? "products" : id);

export function goToChapter(id: ChapterId) {
  const y = chapterStart(id);
  if (director) director.scrollTo(y);
  else scrollToY(y);
  document.getElementById(id)?.focus({ preventScroll: true });
}

/* ── The current chapter: one source for the chapter line and the scrollbar ──
   It follows the scroll position against each chapter's real start, which in the pinned story comes from
   ScrollTrigger (the director), so it is right however the scenes move the page. */
let current = 0;
const listeners = new Set<() => void>();
let frame = 0;
function update() {
  frame = 0;
  if (typeof window === "undefined") return;
  const y = window.scrollY + window.innerHeight * 0.4;
  const next = Math.max(chapters.findLastIndex((c) => regionStart(c.id) <= y), 0);
  if (next === current) return;
  current = next;
  listeners.forEach((fn) => fn());
}
const schedule = () => {
  frame ||= requestAnimationFrame(update);
};
function subscribe(fn: () => void) {
  if (!listeners.size) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
  }
  listeners.add(fn);
  update();
  return () => {
    listeners.delete(fn);
    if (listeners.size) return;
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    cancelAnimationFrame(frame);
    frame = 0;
  };
}

/** Index of the chapter being read. */
export const useChapter = () => useSyncExternalStore(subscribe, () => current, () => 0);
