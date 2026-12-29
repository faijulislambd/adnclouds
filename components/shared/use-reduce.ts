"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (change: () => void) => {
  const list = window.matchMedia(QUERY);
  list.addEventListener("change", change);
  return () => list.removeEventListener("change", change);
};

/** Reduced motion, but false in the server HTML and during hydration, so pieces that render differently with it
 *  don't mismatch. (motion's useReducedMotion reads the setting on the first client render.) */
export function useReduce() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
