"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { driveWithGsap, scrollToY } from "@/components/shared/scroll/lenis-driver";
import { remeasureScrollbar } from "@/components/shared/scroll/scrollbar";
import { useInView } from "motion/react";
import { SceneBoundary, useTabVisible } from "@/components/shared/three/gate";
import { cn } from "@/lib/utils";
import { copy, HeroStill, IntroText, Side } from "./copy";
import Device from "./device";
import { setSimpleView } from "./mode";
import { chapters, headlineAt, LAST, screenAt, storyPose } from "./poses";
import { ScreenLayer } from "./screen-layer";
import { HostingScreen, LaunchScreen, NameScreen, SecurityScreen, VpsScreen } from "./screens";
import { Floor, Wash } from "./wash";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const screens = [null, NameScreen, HostingScreen, VpsScreen, SecurityScreen, LaunchScreen];

/** Chapter list down the right edge, clear of the laptop. */
const railButton = "flex min-h-11 w-full items-center justify-end border-r-2 border-border pr-3 text-right text-sm leading-tight font-medium text-ink-body transition-colors hover:text-foreground aria-[current]:border-primary aria-[current]:font-semibold aria-[current]:text-foreground";

/** The scroll story: one sticky stage. Scrolling sets a single number, and everything on stage follows it. */
export default function Stage() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const story = useRef({ c: 0 });
  const go = useRef<(i: number) => void>(() => {});
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState(1);
  const [chapter, setChapter] = useState(0);
  const inView = useInView(stage);
  const visible = useTabVisible();


  useGSAP(() => {
    // The site's one Lenis instance steps inside GSAP's ticker while the story is on the page.
    const release = driveWithGsap(gsap, ScrollTrigger.update);

    // Each headline with the styles last written to it: a chapter far from view is not written again on every frame.
    const lines = gsap.utils.toArray<HTMLElement>("[data-headline]", stage.current).map((el) => ({ el, at: Number(el.dataset.headline), live: !!el.dataset.live, last: "" }));
    const shown = { screen: -1, chapter: -1 };
    const follow = () => {
      const { c } = story.current;
      for (const line of lines) {
        const { opacity, shift } = headlineAt(line.at, c);
        const o = opacity.toFixed(3);
        const y = shift.toFixed(1);
        const key = o + y;
        if (key === line.last) continue;
        line.last = key;
        line.el.style.opacity = o;
        line.el.style.transform = `translate3d(0, ${y}px, 0)`;
        // Links in a chapter that is not showing must not be reachable by mouse or Tab.
        line.el.style.visibility = opacity > 0.02 || !line.live ? "visible" : "hidden";
      }
      // React renders only when the screen or chapter actually changes.
      const s = screenAt(c);
      const ch = Math.round(c);
      if (s !== shown.screen) setScreen((shown.screen = s));
      if (ch !== shown.chapter) setChapter((shown.chapter = ch));
    };
    // A light scrub: Lenis already smooths the wheel, so a long scrub would only add lag on top of it.
    gsap.to(story.current, { c: LAST, ease: "none", onUpdate: follow, scrollTrigger: { trigger: track.current, start: "top top", end: "bottom bottom", scrub: 0.3 } });
    follow();

    go.current = (i) => {
      const el = track.current!;
      const y = el.getBoundingClientRect().top + window.scrollY + ((el.offsetHeight - window.innerHeight) * i) / LAST;
      scrollToY(y, { duration: 1.2 });
    };
    return () => {
      release();
    };
  }, { scope: stage });

  /* Made once: a chapter change re-renders this component, and without these it also re-rendered the whole 3D scene
     graph and every page on the laptop's screen, a long pause on slower computers. Only their wrappers change. */
  const device = useMemo(
    () => <SceneBoundary><Device kind="laptop" pose={(size, time) => storyPose(story.current.c, size, time)} layer={layer} events={stage} active={inView && visible} onReady={() => setReady(true)} story={() => story.current.c} ticker={gsap.ticker} /></SceneBoundary>,
    [inView, visible],
  );
  const pages = useMemo(() => screens.map((S, i) => S && <S key={i} device />), []);

  // Once the scene runs, the still picture steps aside.
  useEffect(() => {
    ScrollTrigger.refresh();
    remeasureScrollbar();
  }, [ready]);

  // One screen of scroll per chapter. Rounded, because Chrome misplaces the laptop's HTML if the stage ends on half a pixel.
  return (
    <div ref={track} className="relative h-[700svh] supports-[height:round(1px,1px)]:h-[calc(round(600svh,1px)+100svh)]">
      <div ref={stage} data-stage data-ready={ready || undefined} className="sticky top-0 h-svh overflow-clip bg-background">
        <Wash />
        <Wash name="light-wash-alt" className={cn("transition-opacity duration-400", chapter % 2 ? "opacity-100" : "opacity-0")} />
        <Floor glow={chapter === 0} />
        <HeroStill className={cn("transition-opacity duration-400", ready && "opacity-0")} />
        {/* Headlines stand behind the laptop. */}
        {/* Above the canvas, so search results are never drawn under the closed laptop. Clicks pass through except on the search. */}
        <div className="pointer-events-none absolute inset-0 z-10"><IntroText search /></div>
        {copy.map((h, i) => (
          <div key={h.id} data-headline={i + 1} style={{ opacity: 0 }} className={cn("absolute inset-x-0 px-6 xl:px-10", h.place)}>
            <h2 id={`${h.id}-title`} className={h.type}>{h.title}</h2>
          </div>
        ))}
        <div className={cn("pointer-events-none absolute inset-0 transition-opacity duration-400", !ready && "opacity-0")}>
          {device}
        </div>
        {/* Before the screen, so Tab goes from a chapter straight into its controls. Clear of the scrollbar on the right. */}
        <nav aria-label="Chapters" className="absolute top-1/2 right-3 z-20 -translate-y-1/2 sb:right-8">
          <ol className="flex w-[92px] flex-col">
            {chapters.map((c, i) => <li key={c.id}><button type="button" aria-current={i === chapter ? "step" : undefined} onClick={() => go.current(i)} className={railButton}>{c.label}</button></li>)}
            <li className="mt-2 border-t border-border pt-2"><button type="button" onClick={() => { scrollToY(0, { immediate: true }); setSimpleView(true); }} className={railButton}>Simple view</button></li>
          </ol>
        </nav>
        <ScreenLayer ref={layer} ready={ready}>
          {screens.map((S, i) => S && <div key={i} data-screen-id={chapters[i].id} inert={screen !== i} className={cn("absolute inset-0 transition-opacity duration-200", screen === i ? "opacity-100" : "invisible opacity-0")}>{pages[i]}</div>)}
        </ScreenLayer>
        {/* Short text and links stand in front. */}
        {copy.map((h, i) => <div key={h.id} data-headline={i + 1} data-live style={{ opacity: 0, visibility: "hidden" }} className="pointer-events-none absolute inset-0 [&_a]:pointer-events-auto"><Side id={h.id} /></div>)}
      </div>
    </div>
  );
}
