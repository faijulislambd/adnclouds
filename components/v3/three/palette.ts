import { useMemo } from "react";
import { useThree } from "@react-three/fiber";

const tokens = { bg: "--background", glow: "--brand-green", soft: "--mint-tint", body: "--surface-raised", deep: "--teal-900", mid: "--teal-800", ink: "--ink" };

/** Theme colours, read from the CSS variables where the canvas sits. */
export function usePalette() {
  const el = useThree((s) => s.gl.domElement);
  return useMemo(() => {
    const css = getComputedStyle(el);
    return Object.fromEntries(Object.entries(tokens).map(([k, v]) => [k, css.getPropertyValue(v).trim()])) as Record<keyof typeof tokens, string>;
  }, [el]);
}
