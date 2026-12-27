import { useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";

const tokens = { bg: "--background", glow: "--brand-green", soft: "--mint-tint", body: "--surface-raised", deep: "--teal-900", mid: "--teal-800", ink: "--ink", rail: "--adn-rail", white: "--color-on-dark", silver: "--silver", silverDeep: "--silver-deep", key: "--key", bezel: "--bezel" };
/** Used when a token is missing, for example while a dev server still serves an older stylesheet. Without it the part would turn plain white. */
const backup: Partial<typeof tokens> = { silver: "--border", silverDeep: "--adn-rail", key: "--teal-800", bezel: "--ink" };
type Palette = Record<keyof typeof tokens, string>;

const read = (el: Element) => {
  const css = getComputedStyle(el);
  return Object.fromEntries(Object.entries(tokens).map(([k, v]) => [k, (css.getPropertyValue(v) || css.getPropertyValue(backup[k as keyof typeof tokens] ?? "")).trim()])) as Palette;
};

/** Theme colours, read from the CSS variables where the canvas sits. Follows Version 4's light and dark switch. */
export function usePalette() {
  const el = useThree((s) => s.gl.domElement);
  const [colors, setColors] = useState(() => read(el));
  useEffect(() => {
    const watch = new MutationObserver(() => setColors(read(el)));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => watch.disconnect();
  }, [el]);
  return colors;
}
