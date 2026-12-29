"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { driveWithGsap, scrollToY } from "@/components/shared/scroll/lenis-driver";
import { remeasureScrollbar } from "@/components/shared/scroll/scrollbar";
import { assembled, bar, chapters, setDirector, type ChapterId } from "./scroll";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Pins and scrubs the story. Loads only on wide screens with a mouse and motion allowed, and renders nothing. */
export default function Director() {
  useGSAP(() => {
    // The story only runs on wide screens with a mouse, where the bar above the chapters is the header alone.
    const BAR = bar();
    const TOP = `top ${BAR}px`;
    // The site's one Lenis instance steps inside GSAP's ticker while the story is on the page.
    const release = driveWithGsap(gsap, ScrollTrigger.update);

    const triggers = new Map<string, ScrollTrigger>();
    const byId = (id: string) => document.getElementById(id)!;
    /** Taller than the screen: hold its bottom edge, so all of it can be read before the next chapter covers it. */
    const tall = (el: HTMLElement) => el.offsetHeight > window.innerHeight - BAR + 1;

    /* The wrappers are already in the page. If GSAP added its own, the chapter would be moved in the document,
       which drops keyboard focus and replays its animations. Transforms also keep pinning out of layout shift. */
    const pinned = (el: HTMLElement) => ({ pin: true, pinSpacer: el.parentElement!, pinType: "transform" as const });

    /** Holds a chapter still while the next one slides over it. */
    const cover = (id: ChapterId, next: string) => {
      const el = byId(id);
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: () => (tall(el) ? "bottom bottom" : TOP),
          endTrigger: byId(next),
          end: TOP,
          ...pinned(el),
          pinSpacing: false,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      tl.to(el.querySelector("[data-inner]"), { scale: 0.93, opacity: 0.35, ease: "none" }, 0);
      triggers.set(id, tl.scrollTrigger!);
      return tl;
    };

    const name = cover("name", "products");
    gsap.utils.toArray<HTMLElement>("[data-line]").forEach((line, i) => name.to(line, { xPercent: i ? 14 : -14, ease: "none" }, 0));

    // Products pass sideways while the page scrolls down.
    const row = byId("products");
    const track = row.querySelector<HTMLElement>("[data-track]")!;
    const distance = () => track.scrollWidth - track.clientWidth;
    const slide = gsap.to(track.children, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: { trigger: row, start: TOP, end: () => `+=${distance()}`, ...pinned(row), scrub: true, invalidateOnRefresh: true },
    });
    track.style.overflowX = "clip";
    track.scrollLeft = 0;

    cover("home", "power");
    cover("power", "protection");

    const protection = byId("protection");
    const build = gsap.timeline({
      scrollTrigger: { trigger: protection, start: TOP, end: "+=110%", ...pinned(protection), scrub: true, onUpdate: (s) => assembled.set(Math.min(s.progress / 0.8, 1)) },
    });
    build
      .from(protection.querySelectorAll("[data-layer]"), { x: 90, opacity: 0.15, stagger: 0.25, duration: 0.5, ease: "power2.out" })
      .from(protection.querySelector("[data-lock]"), { scale: 0.92, opacity: 0.35, duration: 0.4, ease: "power2.out" })
      .to({}, { duration: 0.3 });
    triggers.set("protection", build.scrollTrigger!);
    triggers.set("products", slide.scrollTrigger!);
    assembled.set(0);

    // Pins move every section below them: the scrollbar measures again whenever ScrollTrigger does.
    ScrollTrigger.addEventListener("refresh", remeasureScrollbar);

    setDirector({
      startOf: (id) => {
        const t = triggers.get(id);
        // A tall chapter pins at its bottom edge, so its beginning is further up.
        return t && Math.max(t.start - (id !== "products" && tall(byId(id)) ? byId(id).offsetHeight - (window.innerHeight - BAR) : 0), 0);
      },
      scrollTo: (y) => scrollToY(y, { duration: 1 }),
    });

    /* Keyboard focus can land on something that is covered, or off to the side. Bring it back into view. */
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      if (!el.matches(":focus-visible")) return;
      const section = el.closest<HTMLElement>("[data-chapter]");
      if (!section) return;
      if (section === row) {
        const st = slide.scrollTrigger!;
        const card = el.closest<HTMLElement>("[data-panel]");
        if (!card) return;
        const wanted = Math.min(card.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), st.end - st.start);
        scrollToY(st.start + Math.max(wanted, 0), { immediate: true });
      } else {
        const t = triggers.get(section.id);
        if (t && section.id !== "protection" && window.scrollY > t.start + 4) scrollToY(t.start, { immediate: true });
      }
    };
    document.addEventListener("focusin", onFocus);

    // Anything that changes a chapter's height moves every scene after it.
    let timer: ReturnType<typeof setTimeout>;
    const heights = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => ScrollTrigger.refresh(), 150);
    });
    // GSAP fixes the height of a pinned chapter, so watch the content inside it.
    [...chapters.map((c) => byId(c.id)), row].forEach((el) => heights.observe(el.firstElementChild!));

    return () => {
      clearTimeout(timer);
      heights.disconnect();
      document.removeEventListener("focusin", onFocus);
      ScrollTrigger.removeEventListener("refresh", remeasureScrollbar);
      setDirector(null);
      assembled.set(1);
      track.style.overflowX = "";
      release();
    };
  });
  return null;
}
