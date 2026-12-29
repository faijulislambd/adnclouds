import { useSyncExternalStore } from "react";

/** Which pricing card design is showing. One choice for every version, so they can be compared on the live site. */
export const cardStyles = [
  { value: "classic", label: "Classic+" },
  { value: "flip", label: "Flip" },
  { value: "spec", label: "Live Spec" },
] as const;
export type CardStyle = (typeof cardStyles)[number]["value"];

const KEY = "adn-card-style";
const listeners = new Set<() => void>();
let current: CardStyle | null = null;

const isStyle = (v: unknown): v is CardStyle => cardStyles.some((s) => s.value === v);
const read = (): CardStyle => {
  if (!current) {
    try {
      const saved = localStorage.getItem(KEY);
      current = isStyle(saved) ? saved : "classic";
    } catch {
      current = "classic";
    }
  }
  return current;
};

export function setCardStyle(style: CardStyle) {
  current = style;
  try {
    localStorage.setItem(KEY, style);
  } catch {
    // Private mode: the choice lasts until the page is closed.
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
/** The server and first render use Classic+, so there is never a hydration mismatch. */
export const useCardStyle = () => useSyncExternalStore(subscribe, read, () => "classic" as CardStyle);
