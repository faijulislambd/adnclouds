"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { useInView, useScroll } from "motion/react";
import { cn } from "@/lib/utils";
import { AccentPoster, RackPoster } from "./posters";
import type { AccentKind } from "./three/accents";
import { SceneBoundary, useSceneGate } from "./three/gate";

const Journey = dynamic(() => import("./three/journey"), { ssr: false });
const Accent = dynamic(() => import("./three/accents"), { ssr: false });

const fade = "transition-opacity duration-400 ease-out";

/** Pins the scene behind the chapters and hands it their scroll progress. The text never depends on it. */
export function JourneyStage({ children }: { children: React.ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start start", "end end"] });
  const inView = useInView(stage);
  const load = useSceneGate();
  const [ready, setReady] = useState(false);
  return (
    <div ref={stage} className="relative">
      <div aria-hidden className="sticky top-0 h-svh overflow-hidden">
        <div className={cn("absolute inset-x-0 top-20 flex justify-center lg:inset-y-0 lg:right-[6%] lg:left-auto lg:items-center", fade, ready && "opacity-0")}>
          <RackPoster className="h-[38svh] lg:h-[70svh]" />
        </div>
        <div className={cn("absolute inset-0", fade, !ready && "opacity-0")}>
          {load && <SceneBoundary><Journey progress={scrollYProgress} active={inView} onReady={() => setReady(true)} /></SceneBoundary>}
        </div>
        {/* Keeps text readable over any frame of the scene. */}
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/85 to-transparent lg:bg-linear-to-r lg:via-background/70 lg:to-65%" />
      </div>
      <div className="relative -mt-[100svh]">{children}</div>
    </div>
  );
}

export function AccentStage({ kind }: { kind: AccentKind }) {
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box);
  const load = useSceneGate();
  const [ready, setReady] = useState(false);
  return (
    <div ref={box} aria-hidden className="relative h-[300px] lg:h-[460px]">
      <div className={cn("absolute inset-0 flex items-center justify-center", fade, ready && "opacity-0")}><AccentPoster kind={kind} /></div>
      <div className={cn("absolute inset-0", fade, !ready && "opacity-0")}>
        {load && <SceneBoundary><Accent kind={kind} active={inView} onReady={() => setReady(true)} /></SceneBoundary>}
      </div>
    </div>
  );
}
