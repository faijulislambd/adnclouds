"use client";

import dynamic from "next/dynamic";
import { createContext, use, useRef, useState } from "react";
import { useInView, useScroll } from "motion/react";
import { cn } from "@/lib/utils";
import { FloatingImage } from "@/components/shared/floating-image";
import type { ImageName } from "@/lib/data/images";
import type { AccentKind } from "./three/accents";
import { SceneBoundary, useSceneGate } from "./three/gate";

const Journey = dynamic(() => import("./three/journey"), { ssr: false });
const Accent = dynamic(() => import("./three/accents"), { ssr: false });

const posters: Record<AccentKind, ImageName> = { storage: "hosting", cores: "vps-chip", tlds: "domains", lock: "ssl-shield" };

const SceneReady = createContext(false);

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
        <div className={cn("absolute inset-0", fade, !ready && "opacity-0")}>
          {load && <SceneBoundary><Journey progress={scrollYProgress} active={inView} onReady={() => setReady(true)} /></SceneBoundary>}
        </div>
        {/* Keeps text readable over any frame of the scene. */}
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/85 to-transparent lg:bg-linear-to-r lg:via-background/70 lg:to-65%" />
      </div>
      <SceneReady value={ready}><div className="relative -mt-[100svh] overflow-x-clip">{children}</div></SceneReady>
    </div>
  );
}

/**
 * A chapter's picture. Its space is always reserved, so text never sits on top of it.
 * `poster` pictures stand in for the 3D scene and fade out once the scene is running.
 */
export function ChapterImage({ name, poster, hero, className }: { name: ImageName; poster?: boolean; hero?: boolean; className?: string }) {
  const ready = use(SceneReady);
  return (
    <div aria-hidden className={cn("flex min-w-0 items-center justify-center", fade, poster && ready && "pointer-events-none opacity-0")}>
      <FloatingImage name={name} hero={hero} sizes="(min-width: 1024px) 560px, 38svh" className={cn("w-[38svh] max-w-full lg:w-full", className)} />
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
      <div className={cn("absolute inset-0 flex items-center justify-center", fade, ready && "opacity-0")}><FloatingImage name={posters[kind]} hero sizes="(min-width: 1024px) 460px, 300px" className="w-[300px] lg:w-[460px]" /></div>
      <div className={cn("absolute inset-0", fade, !ready && "opacity-0")}>
        {load && <SceneBoundary><Accent kind={kind} active={inView} onReady={() => setReady(true)} /></SceneBoundary>}
      </div>
    </div>
  );
}
