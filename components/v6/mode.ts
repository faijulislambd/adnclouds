"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useSceneGateState } from "@/components/shared/three/gate";

const KEY = "adn-v6-simple";
const listeners = new Set<() => void>();
let fallback = false;
const read = () => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return fallback;
  }
};
export function setSimpleView(on: boolean) {
  fallback = on;
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {}
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useSimpleView = () => useSyncExternalStore(subscribe, read, () => false);

/** The laptop needs a real desktop window. Anything smaller gets the same story as a normal page. */
const ROOM = "(min-width: 1100px) and (min-height: 620px)";
const watch = (cb: () => void) => {
  const q = window.matchMedia(ROOM);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};
const useRoom = () => useSyncExternalStore(watch, () => window.matchMedia(ROOM).matches, () => false);

/** `can`: this computer could show the 3D version. `on`: it is showing. */
export function useLaptop({ story = false } = {}) {
  const state = useSceneGateState();
  const gate = state === "yes";
  const room = useRoom();
  const simple = useSimpleView();
  const [late, setLate] = useState<boolean | null>(null);
  // Never swap the page under someone who has already scrolled into it.
  useEffect(() => {
    if (!gate || late !== null) return;
    const id = requestAnimationFrame(() => setLate(story && window.scrollY > window.innerHeight * 0.4));
    return () => cancelAnimationFrame(id);
  }, [gate, late, story]);
  const can = gate && room;
  // Still deciding, and the 3D story is likely: the page shows the story's own first view meanwhile (see story.tsx).
  const pending = !simple && (state === "pending" || (gate && room && late === null));
  return { can, pending, on: can && !simple && late === false, start: () => { setLate(false); setSimpleView(false); } };
}
