import { motionValue } from "motion/react";

export const chapters = [
  { id: "name", label: "Name" },
  { id: "home", label: "Home" },
  { id: "power", label: "Power" },
  { id: "protection", label: "Protection" },
  { id: "launch", label: "Launch" },
] as const;
export type ChapterId = (typeof chapters)[number]["id"];

/** Height of the sticky build line. Chapters start right below it. */
export const BAR = 60;

/** Pinned scenes only run where they are comfortable. Everyone else gets the same chapters as a normal page.
    The same query is the `story` variant in globals.css. */
export const STORY = "(min-width: 1024px) and (min-height: 680px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/** How far the security layers have come together: 0 apart, 1 assembled. Stays 1 without the pinned scene. */
export const assembled = motionValue(1);

/** Set by the pinned scene, where an element's place on screen is not its scroll position. */
type Director = { startOf: (id: ChapterId) => number | undefined; scrollTo: (y: number) => void };
let director: Director | null = null;
export const setDirector = (d: Director | null) => {
  director = d;
};

export const chapterStart = (id: ChapterId) => {
  const pinned = director?.startOf(id);
  if (pinned !== undefined) return pinned;
  const el = document.getElementById(id);
  return el ? el.getBoundingClientRect().top + window.scrollY - BAR : 0;
};

export function goToChapter(id: ChapterId) {
  const y = chapterStart(id);
  if (director) director.scrollTo(y);
  else window.scrollTo({ top: y });
  document.getElementById(id)?.focus({ preventScroll: true });
}
