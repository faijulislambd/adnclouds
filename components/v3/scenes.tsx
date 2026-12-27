"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, use, useCallback, useRef, useState } from "react";
import { useInView, useMotionValueEvent, useScroll } from "motion/react";
import { cn } from "@/lib/utils";
import { FloatingImage } from "@/components/shared/floating-image";
import type { ImageName } from "@/lib/data/images";
import { SceneBoundary, useSceneGate, useTabVisible } from "@/components/shared/three/gate";
import { productNames, SceneTip, trackTip } from "@/components/shared/three/scene";
import { versionHref } from "@/lib/version";

const Journey = dynamic(() => import("@/components/shared/three/journey"), { ssr: false });

const units = [
  { name: productNames.hosting, href: versionHref("v3", "/hosting") },
  { name: productNames.shared, href: versionHref("v3", "/vps") },
  { name: productNames.dedicated, href: versionHref("v3", "/vps") },
  { name: productNames.domains, href: versionHref("v3", "/domains") },
  { name: productNames.ssl, href: versionHref("v3", "/ssl") },
];

const SceneReady = createContext(false);

const fade = "transition-opacity duration-400 ease-out";

/** Pins the scene behind the chapters and hands it their scroll progress. The text never depends on it. */
export function JourneyStage({ children }: { children: React.ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start start", "end end"] });
  const inView = useInView(stage);
  const visible = useTabVisible();
  const load = useSceneGate();
  const [ready, setReady] = useState(false);
  const [unit, setUnit] = useState<string | null>(null);
  // The rack can be used only while the first chapter is on screen.
  const [first, setFirst] = useState(true);
  useMotionValueEvent(scrollYProgress, "change", (p) => setFirst(p < 0.18));
  const hover = useCallback((name: string | null) => setUnit(name), []);
  const shown = first ? unit : null;
  return (
    <div ref={stage} onPointerMove={trackTip} className={cn("relative", shown && "cursor-pointer")}>
      <div aria-hidden className="sticky top-0 h-svh overflow-hidden">
        <div className={cn("absolute inset-0", fade, !ready && "opacity-0")}>
          {load && (
            <SceneBoundary>
              <Journey progress={scrollYProgress} active={inView && visible} onReady={() => setReady(true)} events={stage} rack={{ units, active: shown, enabled: first, onHover: hover, onOpen: (href) => { if (first) router.push(href); } }} />
            </SceneBoundary>
          )}
        </div>
        {/* Keeps text readable over any frame of the scene. */}
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/85 to-transparent lg:bg-linear-to-r lg:via-background/70 lg:to-65%" />
      </div>
      <SceneReady value={ready}>
        <div className="relative -mt-[100svh] overflow-x-clip">
          {/* The rack for keyboards: each link lights up its unit and shows itself while focused. */}
          {ready && (
            <nav aria-label="Server rack" className="absolute top-24 right-6 z-10">
              {units.map((u) => <Link key={u.name} href={u.href} onFocus={() => setUnit(u.name)} onBlur={() => setUnit(null)} className="sr-only rounded-full bg-primary font-heading font-semibold text-primary-foreground focus:not-sr-only focus:absolute focus:right-0 focus:px-5! focus:py-3! focus:whitespace-nowrap">Open {u.name}</Link>)}
            </nav>
          )}
          {children}
        </div>
      </SceneReady>
      <SceneTip text={shown} />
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
