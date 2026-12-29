import type Lenis from "lenis";

/* The one Lenis instance, and what drives its frames.

   It runs on its own requestAnimationFrame loop, so pages without GSAP never load it. A page with pinned or scrubbed
   GSAP scenes (Versions 5 and 6) calls `driveWithGsap`: Lenis then steps inside `gsap.ticker`, and every Lenis scroll
   updates ScrollTrigger in the same frame, so the scenes never fall a frame behind the page. */

type Ticker = { add: (fn: (time: number) => void, once?: boolean, prioritize?: boolean) => void; remove: (fn: (time: number) => void) => void; lagSmoothing: (threshold: number, adjusted?: number) => void };
type Gsap = { ticker: Ticker };

let lenis: Lenis | null = null;
let gsap: { gsap: Gsap; update: () => void } | null = null;
let raf = 0;
const listeners = new Set<(l: Lenis | null) => void>();

const loop = (time: number) => {
  lenis?.raf(time);
  raf = requestAnimationFrame(loop);
};
const tick = (time: number) => lenis?.raf(time * 1000);

function stopDriving() {
  cancelAnimationFrame(raf);
  raf = 0;
  if (gsap) gsap.gsap.ticker.remove(tick);
}

function drive() {
  stopDriving();
  if (!lenis) return;
  // First in GSAP's frame, so scenes that also step in it (the Version 6 laptop) read the new position, never the last.
  if (gsap) gsap.gsap.ticker.add(tick, false, true);
  else raf = requestAnimationFrame(loop);
}

/** Set by the root provider when Lenis starts or stops. */
export function setLenis(next: Lenis | null) {
  if (lenis && gsap) lenis.off("scroll", gsap.update);
  stopDriving();
  lenis = next;
  if (lenis && gsap) lenis.on("scroll", gsap.update);
  drive();
  listeners.forEach((fn) => fn(lenis));
}

/** The Lenis instance, or null when scrolling is native (touch, reduced motion, small screens). */
export const getLenis = () => lenis;

export function onLenis(fn: (l: Lenis | null) => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** Scrolls the page: smoothly through Lenis when it runs, otherwise natively and at once. */
export function scrollToY(y: number, opts: { immediate?: boolean; duration?: number } = {}) {
  if (lenis) lenis.scrollTo(y, { immediate: opts.immediate, duration: opts.duration, force: true });
  else window.scrollTo({ top: y, behavior: "instant" });
}

/** Hands Lenis's frames to GSAP while a GSAP scene is on the page. Returns the function that hands them back. */
export function driveWithGsap(g: Gsap, update: () => void) {
  if (lenis && gsap) lenis.off("scroll", gsap.update);
  stopDriving();
  gsap = { gsap: g, update };
  g.ticker.lagSmoothing(0);
  if (lenis) lenis.on("scroll", update);
  drive();
  return () => {
    if (gsap?.update !== update) return;
    lenis?.off("scroll", update);
    stopDriving();
    g.ticker.lagSmoothing(500, 33);
    gsap = null;
    drive();
  };
}
