"use client";

import { useEffect } from "react";
import { useReducedMotion } from "motion/react";
import "lenis/dist/lenis.css";

/** Lenis smooth scrolling. Never loads when reduced motion is on, or on touch screens, which scroll smoothly already. */
export function SmoothScroll() {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce || window.matchMedia("(pointer: coarse)").matches) return;
    let stop = () => {};
    let cancelled = false;
    void import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({
        autoRaf: true,
        anchors: { offset: -72 },
        allowNestedScroll: true,
        // Leave the wheel alone while a menu or dropdown is open.
        prevent: () => !!document.querySelector("[role=dialog],[role=listbox]"),
      });
      stop = () => lenis.destroy();
    });
    return () => {
      cancelled = true;
      stop();
    };
  }, [reduce]);
  return null;
}
