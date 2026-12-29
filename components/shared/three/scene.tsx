"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type CSSProperties } from "react";
import { useInView, useMotionValue, useMotionValueEvent, useScroll, type MotionValue } from "motion/react";
import { LockKeyhole, LockKeyholeOpen } from "lucide-react";
import { FloatingImage } from "@/components/shared/floating-image";
import { defaultTlds } from "@/lib/data/features";
import type { ImageName } from "@/lib/data/images";
import { products, type Product } from "@/lib/data/plans";
import { updatePlans, usePlanState } from "@/lib/plan-store";
import { useTypedName } from "@/lib/typed-name";
import { cn } from "@/lib/utils";
import { ChassisDrawing, chassisLabel, useChassisData, type ChassisTheme } from "../plan-chassis";
import { SceneBoundary, useSceneGate, useTabVisible } from "./gate";
import type { SceneProps } from "./world";

const World = dynamic(() => import("./world"), { ssr: false });
const fade = "transition-opacity duration-400 ease-out";

/** Small label that follows the cursor over a scene. `data-tip` moves with --tx and --ty. */
export function SceneTip({ text }: { text: string | null }) {
  return <div aria-hidden style={{ transform: "translate(calc(var(--tx, 0px) - 50%), calc(var(--ty, 0px) - 52px))" } as CSSProperties} className={cn("pointer-events-none absolute top-0 left-0 z-10 rounded-full bg-teal-900 px-4 py-2 font-heading text-sm font-semibold whitespace-nowrap text-on-dark shadow-raised ring-1 ring-on-dark/20", fade, !text && "opacity-0")}>{text}</div>;
}

export const trackTip = (e: React.PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--tx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--ty", `${e.clientY - r.top}px`);
};

/** Fixed-size box: the picture shows first and stays wherever 3D is off (phones, reduced motion, slow hardware). */
function Frame({ scene, poster, fallback, hero, label, className, imageClassName, clickable }: { scene: SceneProps; poster: ImageName; fallback?: React.ReactNode; hero?: boolean; label: string; className?: string; imageClassName?: string; clickable?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const near = useInView(box, { margin: "300px", once: true });
  const inView = useInView(box);
  const visible = useTabVisible();
  const allowed = useSceneGate();
  const [ready, setReady] = useState(false);
  const [tip, setTip] = useState<string | null>(null);
  return (
    <div ref={box} role="img" aria-label={label} data-scene={scene.kind} data-ready={ready || undefined} onPointerMove={trackTip} className={cn("relative", className)}>
      <div className={cn("absolute inset-0 flex items-center justify-center", fade, ready && "invisible opacity-0")}>{fallback ?? <FloatingImage name={poster} hero={hero} parallax={0} sizes="(min-width: 1024px) 440px, 280px" className={cn("w-[280px] max-w-full lg:w-[400px]", imageClassName)} />}</div>
      {allowed && near && (
        <div className={cn("absolute inset-0", fade, !ready && "opacity-0", clickable && tip ? "cursor-pointer" : "cursor-grab active:cursor-grabbing")}>
          <SceneBoundary><World scene={scene} active={inView && visible} onHover={setTip} onReady={() => setReady(true)} /></SceneBoundary>
        </div>
      )}
      <SceneTip text={ready ? tip : null} />
    </div>
  );
}

type Box = { className?: string; imageClassName?: string; hero?: boolean };

/**
 * The plan chassis, following the plan slider for `product` (or whichever product is open when it is left out).
 * 3D on capable computers; the same chassis drawn flat everywhere else.
 */
export function LiveServerScene({ product, label, poster = "hero-rack", theme = "dark", ...box }: Box & { product?: Product | "vps"; label?: string; poster?: ImageName; theme?: ChassisTheme }) {
  const data = useChassisData(product);
  const cpu = data.product === "hosting" ? undefined : data.product;
  return (
    <Frame
      scene={{ kind: "server", level: (data.index + 1) / data.total, cpu, label, theme }}
      poster={poster}
      fallback={<ChassisDrawing data={data} theme={theme} className="max-h-full w-[min(100%,520px)]" />}
      label={`${chassisLabel(data)}${cpu ? `, ${cpu} CPU cores` : ""}`}
      {...box}
    />
  );
}

const pill = "min-h-11 rounded-full px-5 font-heading text-[15px] font-semibold transition-colors duration-200";

/** CPU chip with a Shared / Dedicated switch. The switch is ordinary HTML, so it also works without the 3D scene. */
export function ChipScene({ className, ...box }: Box) {
  const { vps } = usePlanState();
  return (
    <div className="grid justify-items-center gap-3">
      <Frame scene={{ kind: "chip", cpu: vps }} poster="vps-chip" label={vps === "shared" ? "A CPU with eight cores, each shared with other servers" : "A CPU with eight cores, four of them reserved for you"} className={cn("w-full", className)} {...box} />
      <div role="group" aria-label="CPU type" className="flex rounded-full border border-field-border bg-background p-1 text-foreground">
        {(["shared", "dedicated"] as const).map((k) => <button key={k} type="button" aria-pressed={vps === k} onClick={() => updatePlans({ product: k })} className={cn(pill, "aria-pressed:bg-adn-teal aria-pressed:text-on-dark")}>{k === "shared" ? "Shared" : "Dedicated"}</button>)}
      </div>
      <p role="status" className="min-h-12 max-w-sm text-center text-[15px] leading-6 text-foreground/85">{vps === "shared" ? "Shared with others: each core also serves other servers." : "Reserved for you: these cores work only for your server."}</p>
    </div>
  );
}

/** Globe with the name being typed in the domain search. */
export function GlobeScene(box: Box) {
  const name = useTypedName();
  return <Frame scene={{ kind: "globe", name, tlds: defaultTlds }} poster="domains" label={`A globe with ${defaultTlds.join(", ")} name tiles around it`} {...box} />;
}

/** SSL shield. Its layers close as it scrolls into view, or follow `assembled` when a page drives it. */
export function ShieldScene({ assembled, button = true, className, ...box }: Box & { assembled?: MotionValue<number>; button?: boolean }) {
  const target = useRef<HTMLDivElement>(null);
  const [locked, setLocked] = useState(false);
  const own = useMotionValue(1);
  // Spread out while the page is scrolled away, closed when the shield is near the middle of the screen.
  const { scrollYProgress } = useScroll({ target, offset: ["start end", "end start"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => own.set(1 - Math.min(Math.max((Math.abs(p - 0.42) - 0.12) / 0.3, 0), 1)));
  const toggle = () => setLocked((l) => !l);
  return (
    <div ref={target} className="grid justify-items-center gap-3">
      <Frame scene={{ kind: "shield", assembled: assembled ?? own, locked, onLock: toggle }} poster="ssl-shield" label="A padlock inside three shield layers" clickable className={cn("w-full", className)} {...box} />
      {button && (
        <button type="button" aria-pressed={locked} onClick={toggle} className={cn(pill, "inline-flex items-center gap-2 border border-field-border bg-background text-foreground hover:border-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground")}>
          {locked ? <LockKeyhole aria-hidden className="size-4" /> : <LockKeyholeOpen aria-hidden className="size-4" />}{locked ? "Encrypted" : "Close the padlock"}
        </button>
      )}
    </div>
  );
}

export const productNames = { hosting: "Cloud Hosting", shared: products.shared.name, dedicated: products.dedicated.name, domains: "Domains", ssl: "SSL" };
