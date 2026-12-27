"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { useInView, useScroll } from "motion/react";
import { SceneBoundary, useTabVisible } from "@/components/shared/three/gate";
import type { ImageName } from "@/lib/data/images";
import { cn } from "@/lib/utils";
import { display } from "./copy";
import type { Kind, Pose } from "./device";
import { useLaptop } from "./mode";
import { ScreenLayer } from "./screen-layer";
import { HostingScreen, NameScreen, PricesScreen, SecurityScreen, SupportScreen, VpsScreen } from "./screens";
import { Still, Wash } from "./wash";

const Device = dynamic(() => import("./device"), { ssr: false });
const screens = { hosting: HostingScreen, vps: VpsScreen, domains: NameScreen, ssl: SecurityScreen, pricing: PricesScreen, support: SupportScreen };

/** Opening of an inner page: a device at one angle with that page's working interface on it. It turns a little as the page scrolls. */
export function LaptopHero({ screen, kind = "laptop", yaw = -14, still, title, lead, onlyStill, children }: {
  screen: keyof typeof screens;
  kind?: Kind;
  /** Resting angle in degrees. */
  yaw?: number;
  still: ImageName;
  title: string;
  lead: string;
  /** The working interface as normal HTML, for visitors who see the still picture. */
  onlyStill?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const box = useRef<HTMLElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const { on } = useLaptop();
  const [ready, setReady] = useState(false);
  const inView = useInView(box);
  const visible = useTabVisible();
  const { scrollYProgress } = useScroll({ target: box, offset: ["start start", "end start"] });
  const Screen = screens[screen];
  const pose = (size: { width: number; height: number }): Pose => {
    const tall = kind === "monitor" ? 0.9 : 0.76;
    const width = Math.min(size.width * 0.54, (size.height - 110) / tall);
    return { width, x: size.width / 2 - width * 0.55 - Math.max(24, (size.width - 1360) / 2), y: 80 + width * (kind === "monitor" ? 0.35 : 0.365) - size.height / 2, yaw: ((yaw + scrollYProgress.get() * 14) * Math.PI) / 180, pitch: kind === "monitor" ? 0.03 : 0.1, lid: 1, shields: 0 };
  };
  return (
    <section ref={box} data-laptop-hero data-ready={(on && ready) || undefined} className="relative overflow-clip bg-background lg:min-h-[min(100svh,860px)]">
      <Wash name={kind === "monitor" ? "light-wash-alt" : "light-wash-hero"} />
      <div className="relative mx-auto grid max-w-[1360px] items-center gap-6 px-5 pt-28 pb-10 md:px-8 lg:grid-cols-[1fr_1.35fr] lg:min-h-[min(100svh,860px)] lg:pt-28">
        <div className="relative">
          <h1 className={cn(display, "text-[clamp(44px,min(6.4vw,12svh),104px)] leading-[0.96]")}>{title}</h1>
          <p className="mt-6 max-w-sm text-base leading-7 text-ink-body">{lead}</p>
          {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
          {onlyStill && <div inert={on && ready} className={cn("mt-7", on && ready && "invisible")}>{onlyStill}</div>}
        </div>
        <Still name={still} hero className={cn("mx-auto max-w-[760px] transition-opacity duration-400", on && ready && "opacity-0")} />
      </div>
      {on && (
        <>
          <div className={cn("pointer-events-none absolute inset-0 transition-opacity duration-400", !ready && "opacity-0")}>
            <SceneBoundary><Device kind={kind} pose={pose} layer={layer} events={box} active={inView && visible} onReady={() => setReady(true)} /></SceneBoundary>
          </div>
          <ScreenLayer ref={layer} ready={ready}><Screen device /></ScreenLayer>
        </>
      )}
    </section>
  );
}
