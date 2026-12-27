import { useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";

const tokens = { bg: "--background", glow: "--brand-green", soft: "--mint-tint", body: "--surface-raised", deep: "--teal-900", mid: "--teal-800", ink: "--ink", rail: "--adn-rail", white: "--color-on-dark", silver: "--silver", silverDeep: "--silver-deep", key: "--key" };
type Palette = Record<keyof typeof tokens, string>;

const read = (el: Element) => {
  const css = getComputedStyle(el);
  return Object.fromEntries(Object.entries(tokens).map(([k, v]) => [k, css.getPropertyValue(v).trim()])) as Palette;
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
