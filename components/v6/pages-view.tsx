"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "motion/react";
import { useReduce } from "@/components/shared/use-reduce";
import { Laptop, LockKeyhole } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { DomainSearch } from "@/components/shared/domain-search";
import { ChassisDrawing, useChassisData } from "@/components/shared/plan-chassis";
import { Price } from "@/components/shared/price";
import { images } from "@/lib/data/images";
import { products, type Plan } from "@/lib/data/plans";
import { usePlanState } from "@/lib/plan-store";
import { useDomainQuery } from "@/lib/typed-name";
import { cn } from "@/lib/utils";
import { copy, display, IntroText, LaunchActions, lead, type CopyId } from "./copy";
import { chapters as storyChapters } from "./poses";
import { EXAMPLE_DOMAIN, HostingScreen, LaunchScreen, SecurityScreen, VpsScreen } from "./screens";
import { StillWithScreen, type ScreenStill } from "./still-screen";
import { Wash } from "./wash";

/* Version 6 without 3D: phones, tablets, low-power computers, reduced motion and "Simple view".
   The same chapters as the scroll story, on still pictures with the real interface on their screens. */

/** The name being typed anywhere on the page, or the one saved, or an example. */
function useShownDomain() {
  const typed = useDomainQuery().trim().toLowerCase();
  const { domain } = usePlanState();
  if (typed) return typed.includes(".") ? typed : `${typed}.com`;
  return domain || EXAMPLE_DOMAIN;
}

/** The address bar of a browser, the same teal as the bar in the pictures. */
function AddressBar({ domain, className }: { domain: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 rounded-full bg-teal-900 px-5 py-3 text-on-dark", className)}>
      <LockKeyhole aria-hidden className="size-5 shrink-0 text-brand-green" />
      <p className="min-w-0 truncate font-mono text-lg"><span className="text-brand-green">https://</span>{domain}</p>
      <span aria-hidden className="ml-auto flex gap-1.5">{[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-brand-green" />)}</span>
    </div>
  );
}

/** Phones: the typed name, live, as a browser would show it. */
function BrowserPreview() {
  const domain = useShownDomain();
  return (
    <div aria-hidden className="flex h-full flex-col gap-6 p-8">
      <AddressBar domain={domain} className="py-5 [&_p]:text-4xl [&_svg]:size-9" />
      <div className="grid grow grid-cols-[1.4fr_1fr] gap-6">
        <div className="rounded-3xl bg-muted p-8"><p className="font-heading text-6xl font-semibold break-all text-teal-900">{domain.split(".")[0]}</p><p className="mt-4 text-4xl text-ink-body">Your website, live.</p></div>
        <div className="grid gap-4"><div className="rounded-2xl bg-accent" /><div className="rounded-2xl bg-muted" /></div>
      </div>
    </div>
  );
}

/** Desktop: the hero search itself, working, on the laptop screen. */
function ScreenSearch() {
  return (
    <div className="flex h-full flex-col">
      <div aria-hidden className="mx-5 mt-4 flex h-9 shrink-0 items-center justify-end gap-1.5 rounded-full bg-teal-900 px-4">{[0, 1, 2].map((i) => <span key={i} className="size-2 rounded-full bg-brand-green" />)}</div>
      <div data-lenis-prevent className="flex min-h-0 grow flex-col overflow-y-auto px-8 py-5 [scrollbar-width:thin]">
        <div className="my-auto">
          <p className="mb-5 text-center font-heading text-[32px] leading-tight font-semibold tracking-tight text-teal-900">Every business starts with a name.</p>
          <DomainSearch version="v6" shortcut center label="Find your domain" className="[&_form>label]:sr-only" />
        </div>
      </div>
    </div>
  );
}

/** Gentle tilt toward the pointer (at most 6°), on computers with a mouse. Still while typing, and with reduced motion. */
function useTilt() {
  const reduce = useReduce();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);
  const on = !reduce && !busy;
  return {
    style: { transform: on ? `perspective(1600px) rotateX(${tilt.y.toFixed(2)}deg) rotateY(${tilt.x.toFixed(2)}deg)` : undefined },
    track: {
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        if (!on || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        setTilt({ x: ((e.clientX - r.left) / r.width - 0.5) * 12, y: -((e.clientY - r.top) / r.height - 0.5) * 8 });
      },
      onPointerLeave: () => setTilt({ x: 0, y: 0 }),
      onFocusCapture: () => setBusy(true),
      onBlurCapture: () => setBusy(false),
    },
  };
}

function Hero({ start }: { start?: () => void }) {
  const tilt = useTilt();
  return (
    <section aria-label="Your business, in the cloud" data-scroll-section="Intro" {...tilt.track} className="relative overflow-clip bg-background pb-8 sm:pb-12">
      <Wash />
      <Image aria-hidden src={images["floor-reflection-light"].src} alt="" fill sizes="100vw" className="pointer-events-none top-auto! h-[34%]! mask-t-from-20% object-cover opacity-70" />
      <IntroText hint={false} className="relative pt-[96px]! [&_h1]:text-[clamp(40px,min(8.4vw,12.5svh),132px)]! max-sm:[&_h1]:text-[13.5vw]!" />
      {/* Phones: the large search above the laptop, and a live preview of the name on its screen. */}
      <div className="relative mx-auto mt-6 max-w-xl px-4 sm:hidden"><DomainSearch version="v6" shortcut label="Find your domain" /></div>
      <div className="relative mx-auto mt-2 w-[min(calc(100vw-16px),1080px)] sm:-mt-14">
        <div aria-hidden className="mint-glow v6-breathe absolute inset-x-[12%] top-[18%] bottom-[8%] rounded-full" />
        <div className="v6-rise">
          <div className="v6-float">
            <div style={tilt.style} className="transition-transform duration-300 ease-out">
              <StillWithScreen name="laptop-open-front-light" priority screenWidth={720} sizes="(min-width: 1100px) 1080px, 100vw">
                <div className="v6-rise h-full [animation-delay:320ms]">
                  <div className="hidden h-full sm:block"><ScreenSearch /></div>
                  <div className="h-full sm:hidden"><BrowserPreview /></div>
                </div>
              </StillWithScreen>
            </div>
          </div>
        </div>
      </div>
      {start && <div className="relative flex justify-center"><button type="button" onClick={() => { window.scrollTo({ top: 0 }); start(); }} className={cta("outline", "rounded-full")}><Laptop aria-hidden /> Play the 3D story</button></div>}
    </section>
  );
}

/* ── What each chapter's screen shows. The same data as the controls below it, as large as the screen allows. ── */

function PlanPreview({ product }: { product: "hosting" | "vps" }) {
  const data = useChassisData(product);
  const plan: Plan = products[data.product].plans[data.index];
  return (
    <div aria-hidden className="flex h-full flex-col justify-center gap-4 px-8 py-6">
      <ChassisDrawing data={data} theme="light" className="mx-auto max-h-[52%] w-auto" />
      <div className="flex items-end justify-between gap-4 border-t border-border pt-4">
        <p className="font-heading"><span className="block text-xl text-muted-foreground">{plan.label}</span><span className="block text-3xl font-semibold text-teal-900">{plan.tier}</span></p>
        <p className="text-right font-heading text-xl text-ink-body"><Price value={plan.price} brand className="block text-4xl text-foreground" />/{plan.period}</p>
      </div>
    </div>
  );
}

function SecurityPreview() {
  const domain = useShownDomain();
  return (
    <div aria-hidden className="flex h-full flex-col items-center justify-center gap-6 p-8 text-center">
      <span className="flex size-32 items-center justify-center rounded-full bg-accent text-primary"><LockKeyhole className="size-16" strokeWidth={1.5} /></span>
      <p className="max-w-full font-mono text-3xl font-bold break-all text-teal-900"><span className="text-primary">https://</span>{domain}</p>
      <p className="text-xl text-ink-body">SSL, firewall and daily backups</p>
    </div>
  );
}

function LaunchPreview() {
  const s = usePlanState();
  const domain = useShownDomain();
  const hosting = products.hosting.plans[s.index.hosting];
  const vps = products[s.vps].plans[s.index[s.vps]];
  const rows = [["Domain", domain, "On the portal"], ["Web Hosting", hosting.label, hosting.price + " /" + hosting.period], [products[s.vps].short, vps.label, vps.price + " /" + vps.period]];
  return (
    <div aria-hidden className="flex h-full flex-col justify-center px-8 py-6">
      <p className="font-heading text-3xl font-semibold text-teal-900">Your cloud so far</p>
      <ul className="mt-4 border-t border-border">
        {rows.map(([name, value, price]) => (
          <li key={name} className="flex items-center justify-between gap-4 border-b border-border py-3.5">
            <span className="min-w-0"><span className="block text-lg text-ink-body">{name}</span><span className="block truncate font-heading text-2xl font-semibold text-foreground">{value}</span></span>
            <span className="shrink-0 font-heading text-xl font-bold text-foreground">{price}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NamePreview() {
  const domain = useShownDomain();
  return (
    <div aria-hidden className="flex h-full flex-col gap-6 p-8">
      <AddressBar domain={domain} className="py-4 [&_p]:text-2xl" />
      <div className="grow rounded-2xl bg-muted p-6">
        <p className="font-heading text-5xl font-semibold tracking-tight text-teal-900">{domain.split(".")[0]}</p>
        <p className="mt-3 text-2xl text-ink-body">Saved for your site. It stays with you down the page.</p>
      </div>
    </div>
  );
}

const chapters: { id: CopyId; still: ScreenStill; screen: React.ReactNode; controls?: React.ReactNode; muted?: boolean }[] = [
  { id: "name", still: "laptop-open-angle-light", screen: <NamePreview /> },
  { id: "website", still: "laptop-open-front-light", screen: <PlanPreview product="hosting" />, controls: <HostingScreen />, muted: true },
  { id: "power", still: "monitor-desk-light", screen: <PlanPreview product="vps" />, controls: <VpsScreen /> },
  { id: "security", still: "laptop-open-angle-light", screen: <SecurityPreview />, controls: <SecurityScreen />, muted: true },
  { id: "launch", still: "laptop-open-front-light", screen: <LaunchPreview />, controls: <LaunchScreen /> },
];

/** Fades in and rises 16px once, as it enters the screen. Still with reduced motion. */
function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduce = useReduce();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay }} className={className}>
      {children}
    </motion.div>
  );
}

function Chapter({ index }: { index: number }) {
  const c = chapters[index];
  const h = copy.find((x) => x.id === c.id)!;
  return (
    <section id={`${c.id}-chapter`} aria-labelledby={`${c.id}-title`} data-scroll-section={storyChapters.find((s) => s.id === c.id)?.label} className={cn("relative overflow-clip py-16 lg:py-24", c.muted ? "bg-muted" : "bg-background")}>
      {c.muted && <Wash name="light-wash-alt" />}
      <div className="relative mx-auto max-w-[1240px] px-5 md:px-8">
        <div className={cn("grid items-center gap-x-12 gap-y-6", index % 2 ? "lg:grid-cols-[1.25fr_1fr] lg:[&>:first-child]:order-last" : "lg:grid-cols-[1fr_1.25fr]")}>
          <Reveal>
            <p className="font-mono text-sm font-semibold text-primary">Chapter {index + 1} of {chapters.length}</p>
            <h2 id={`${c.id}-title`} className={cn(display, "mt-2 text-[clamp(44px,8vw,92px)] leading-[0.98]")}>{h.title}</h2>
            <p className="mt-5 max-w-md text-lg leading-8 text-ink-body">{lead[c.id]}</p>
            {c.id === "launch" && <LaunchActions className="mt-8" />}
          </Reveal>
          <Reveal delay={0.08}>
            <StillWithScreen name={c.still} screenWidth={640} sizes="(min-width: 1024px) 680px, 100vw">{c.screen}</StillWithScreen>
          </Reveal>
        </div>
        {c.controls && <Reveal className="mt-6">{c.controls}</Reveal>}
      </div>
    </section>
  );
}

/** The whole page without 3D. */
export function Pages({ start }: { start?: () => void }) {
  return (
    <>
      <Hero start={start} />
      {chapters.map((c, i) => <Chapter key={c.id} index={i} />)}
    </>
  );
}

