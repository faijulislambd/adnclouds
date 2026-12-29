"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { getLenis, scrollToY, setLenis } from "./lenis-driver";

/** Smooth wheel scrolling only with a mouse and motion allowed. Touch screens and reduced motion keep native scrolling. */
const SMOOTH = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

const subscribe = (fn: () => void) => {
  const mq = window.matchMedia(SMOOTH);
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
};
const useSmooth = () => useSyncExternalStore(subscribe, () => window.matchMedia(SMOOTH).matches, () => false);

/** Natural, not floaty. `autoRaf` is off because lenis-driver steps the frames (its own loop, or GSAP's ticker). */
const options = { autoRaf: false, lerp: 0.1, smoothWheel: true, syncTouch: false, allowNestedScroll: true } as const;

/** How far down the sticky header reaches, so a section scrolled to is never hidden under it. */
export function headerOffset() {
  let bottom = 0;
  document.querySelectorAll<HTMLElement>("[data-sticky-header]").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.height && r.top < 40 && /fixed|sticky/.test(getComputedStyle(el).position)) bottom = Math.max(bottom, r.bottom);
  });
  return bottom;
}

/** Scrolls to an element below the sticky header and moves keyboard focus there. */
export function scrollToElement(el: HTMLElement, { focus = true } = {}) {
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const y = el.getBoundingClientRect().top + window.scrollY - Math.max(headerOffset() + 12, margin);
  scrollToY(Math.max(y, 0));
  if (!focus) return;
  if (!el.matches("a[href],button,input,select,textarea,[tabindex]")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

/** Open modals, drawers and menus that lock the page. Lenis stops while one is open, so nothing scrolls behind it. */
const LOCKING = "[role=dialog][data-open],[role=dialog][aria-modal=true],[role=alertdialog],[data-slot=select-content][data-open],[data-lenis-stop]";
/** Base UI locks the page by hiding the body's overflow while a modal popup is open. */
const lockedBody = () => document.body.style.overflow === "hidden" || document.documentElement.style.overflow === "hidden";

function Bridge() {
  const lenis = useLenis();
  useEffect(() => {
    setLenis(lenis ?? null);
    return () => setLenis(null);
  }, [lenis]);
  return null;
}

/** One smooth scroller for the whole site, plus the scrolling rules every version shares. */
export function SmoothScroll() {
  const smooth = useSmooth();
  const pathname = usePathname();
  // The copy of the live site is left as it is.
  const on = smooth && !pathname.startsWith("/original");
  const first = useRef(true);

  // A new page starts at the top at once, with no smooth scroll across pages.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!window.location.hash) scrollToY(0, { immediate: true });
    getLenis()?.resize();
  }, [pathname]);

  // Links to a section on the same page land below the sticky header.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href*='#']");
      if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== "_self")) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || url.hash.length < 2) return;
      const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      history.pushState(history.state, "", url.hash);
      scrollToElement(el);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Stop smooth scrolling while a modal, drawer or menu is open, and start it again when it closes.
  useEffect(() => {
    if (!on) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const lenis = getLenis();
      if (!lenis) return;
      const locked = lockedBody() || !!document.querySelector(LOCKING);
      if (locked && !lenis.isStopped) lenis.stop();
      else if (!locked && lenis.isStopped) lenis.start();
    };
    const queue = () => {
      frame ||= requestAnimationFrame(check);
    };
    // Two observers: observing the same element twice with one observer replaces the first options, which silently
    // dropped the watch for dialogs being added.
    const popups = new MutationObserver(queue);
    popups.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-modal", "data-open", "data-lenis-stop"] });
    // Only the body's and root's own style: scenes and scrollbars write styles on every frame further down.
    const locks = new MutationObserver(queue);
    locks.observe(document.body, { attributes: true, attributeFilter: ["style"] });
    locks.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
    return () => {
      popups.disconnect();
      locks.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [on]);

  if (!on) return null;
  return (
    <>
      <ReactLenis root options={options} />
      <Bridge />
    </>
  );
}
