"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { CoreDiagram } from "@/components/shared/core-diagram";
import { cta } from "@/components/shared/cta";
import { DomainSearch } from "@/components/shared/domain-search";
import { FloatingImage } from "@/components/shared/floating-image";
import { PlanTabs } from "@/components/shared/plan-tabs";
import { SliderPanel } from "@/components/shared/plan-slider";
import { Price } from "@/components/shared/price";
import { LiveServerScene, ShieldScene } from "@/components/shared/three/scene";
import { securityLayers } from "@/lib/data/features";
import type { ImageName } from "@/lib/data/images";
import { dedicatedPlans, hostingPlans, products, sharedPlans, type Plan } from "@/lib/data/plans";
import { SSL_PRICE, sslBrands } from "@/lib/data/ssl";
import { updatePlans } from "@/lib/plan-store";
import { cn } from "@/lib/utils";
import { versionHref } from "@/lib/version";
import { BrowserMock } from "./browser-mock";
import { BuildLine, ChapterMarkers } from "./build-line";
import { LaunchBoard } from "./launch-board";
import { assembled, STORY } from "./scroll";
import { useBuild } from "./use-build";

const Director = dynamic(() => import("./director"), { ssr: false });

const subscribe = (cb: () => void) => {
  const q = window.matchMedia(STORY);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};
const useStoryMode = () => useSyncExternalStore(subscribe, () => window.matchMedia(STORY).matches && (navigator.hardwareConcurrency ?? 8) >= 4, () => false);

const title = "font-heading text-[40px] leading-[1.04] font-bold tracking-tight text-balance text-foreground sm:text-6xl xl:text-7xl";

/** One full screen of the story. */
function Chapter({ id, n, heading, lead, children, className, grid }: { id: string; n: number; heading: string; lead: string; children: React.ReactNode; className?: string; grid?: string }) {
  return (
    <section id={id} data-chapter tabIndex={-1} aria-labelledby={`${id}-title`} className={cn("relative scroll-mt-(--v5-bar) overflow-clip bg-background text-foreground outline-none lg:min-h-[calc(100svh-var(--v5-bar))]", className)}>
      <div data-inner className="mx-auto flex w-full max-w-[1320px] flex-col justify-center px-5 py-16 lg:min-h-[calc(100svh-var(--v5-bar))] lg:px-10 lg:py-10">
        <div className={cn("grid gap-x-16 gap-y-10 lg:grid-cols-[1.1fr_1fr] lg:items-center", grid)}>
          <div className="min-w-0">
            <p className="font-heading text-lg font-semibold text-foreground">Chapter {n}</p>
            <h2 id={`${id}-title`} className={cn(title, "mt-2")}>{heading}</h2>
            <p className="text-body-lg mt-4 max-w-xl text-foreground/85">{lead}</p>
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}

const panels: { name: string; body: string; href: string; image: ImageName; plan?: Plan; note?: string }[] = [
  { name: "Web Hosting", body: "Your website, email and databases, run from cPanel.", href: versionHref("v5", "/hosting"), image: "hosting", plan: hostingPlans[0] },
  { name: "Shared VPS", body: "Your own server. CPU time is shared with other servers.", href: versionHref("v5", "/vps"), image: "float-server", plan: sharedPlans[0] },
  { name: "Dedicated VPS", body: "Your own server, with CPU cores reserved for you.", href: versionHref("v5", "/vps"), image: "vps-chip", plan: dedicatedPlans[0] },
  { name: "Domains", body: "Register, transfer and renew names.", href: versionHref("v5", "/domains"), image: "domains", note: "Prices on the portal" },
  { name: "SSL", body: "Sectigo and DigiCert certificates.", href: versionHref("v5", "/ssl"), image: "ssl-shield", note: SSL_PRICE },
];

const sslTypes = [...new Set(sslBrands.flatMap((b) => b.types.map((t) => t.name)))];

function NameChapter() {
  return (
    <section id="name" data-chapter tabIndex={-1} aria-labelledby="name-title" className="relative scroll-mt-(--v5-bar) overflow-clip bg-accent outline-none lg:min-h-[calc(100svh-var(--v5-bar))]">
      <div data-inner className="mx-auto flex w-full max-w-[1320px] flex-col justify-center gap-10 px-5 py-12 lg:min-h-[calc(100svh-var(--v5-bar))] lg:gap-14 lg:px-10 lg:py-10">
        <h1 id="name-title" className="font-heading text-[clamp(56px,13.2vw,204px)] leading-[0.94] font-bold tracking-[-0.045em] text-accent-foreground">
          <span className="block overflow-y-clip pb-[0.12em]"><span data-line className="block"><span className="kinetic block">Your name</span></span></span>
          <span className="-mt-[0.12em] block overflow-y-clip pb-[0.12em] lg:text-right"><span data-line className="block"><span className="kinetic block [animation-delay:90ms]">online</span></span></span>
        </h1>
        <div className="grid items-end gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.5fr]">
          <p className="max-w-md text-xl leading-8 text-accent-foreground">Build your cloud in 5 chapters. It starts with a domain name, and what you choose here comes along to the end.</p>
          <div className="rounded-3xl bg-background p-5 sm:p-7"><DomainSearch version="v5" shortcut label="Chapter 1: which name is yours?" /></div>
        </div>
      </div>
    </section>
  );
}

function ProductsRow() {
  return (
    <section id="products" data-chapter aria-labelledby="products-title" className="dark relative overflow-clip bg-teal-900 text-foreground scheme-dark story:h-[calc(100svh-var(--v5-bar))]">
      <div className="mx-auto flex h-full max-w-[1320px] flex-col justify-center gap-10 px-5 py-16 lg:px-10 story:max-w-none story:px-0 story:py-8">
        <h2 id="products-title" className="font-heading text-3xl font-semibold text-balance sm:text-4xl story:px-[max(40px,calc(50vw-620px))]">A name needs something behind it.</h2>
        <ul data-track className="grid gap-4 sm:grid-cols-2 story:relative story:flex story:gap-6 story:overflow-x-auto story:px-[max(40px,calc(50vw-620px))]">
          {panels.map((p) => (
            <li key={p.name} data-panel className="min-w-0 story:w-[620px] story:shrink-0">
              <Link href={p.href} className="group grid h-full grid-cols-[1fr_120px] items-center gap-4 rounded-3xl bg-background p-6 transition-colors duration-200 hover:bg-muted focus-visible:-outline-offset-4 story:h-[min(54svh,480px)] story:grid-cols-[1fr_260px] story:p-10">
                <div className="flex h-full min-w-0 flex-col items-start">
                  <h3 className="font-heading text-2xl leading-tight font-bold sm:text-3xl story:text-5xl">{p.name}</h3>
                  <p className="mt-3 text-foreground/80 story:text-lg">{p.body}</p>
                  <span className="mt-auto pt-6 text-foreground/80">{p.plan ? <>from <Price value={p.plan.price} brand className="text-xl text-foreground story:text-3xl" /> /{p.plan.period}</> : p.note}</span>
                  <span className="mt-3 flex items-center gap-2 font-semibold text-primary">Look inside <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover:translate-x-1" /></span>
                </div>
                <FloatingImage name={p.image} parallax={0} sizes="(min-width: 1024px) 260px, 120px" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function PowerChapter() {
  const { vpsKind, domain, vps } = useBuild();
  return (
    <Chapter id="power" n={3} heading="Your power" lead="Need more than a website? Take a whole server and set its memory." className="dark scheme-dark" grid="lg:items-start">
      <div className="min-w-0 lg:col-start-1 lg:row-start-2">
        <PlanTabs label="Kind of server" value={vpsKind} onChange={(p) => updatePlans({ product: p })} items={(["shared", "dedicated"] as const).map((k) => ({ value: k, label: products[k].short }))} className="[&_[role=tab]]:min-h-11 [&_[role=tab]]:lg:py-1.5 [&_[role=tab]>span]:lg:text-lg">
          <SliderPanel product={vpsKind} aside={null} stacked bars={false} />
        </PlanTabs>
      </div>
      <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <LiveServerScene product="vps" label={domain} className="peer h-[290px] lg:h-[min(44svh,440px)]" imageClassName="w-[280px] lg:w-[min(42svh,420px)]" />
        <p className="relative mx-auto mt-2 w-fit peer-data-ready:invisible max-w-full truncate rounded-full border border-primary bg-background px-5 py-2 text-center font-mono text-sm">{domain}</p>
        <dl className="mt-6 grid grid-cols-4 gap-x-3 border-y border-border py-3">
          {vps.specs.map((s) => <div key={s.key}><dt className="text-xs text-muted-foreground">{s.label}</dt><dd className="font-mono text-lg font-bold">{s.value}</dd></div>)}
        </dl>
        <CoreDiagram type={vpsKind} row className="mt-5" coreClassName="rounded-md" />
      </div>
    </Chapter>
  );
}

function ProtectionChapter() {
  const { domain, ssl } = useBuild();
  return (
    <Chapter id="protection" n={4} heading="Your protection" lead="Three layers close around your server. A certificate turns the address into a private one." className="bg-surface-mint">
      <div className="min-w-0 lg:col-start-1">
        <fieldset>
          <legend className="font-heading text-lg font-semibold">Add a certificate to your build</legend>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {["", ...sslTypes].map((t) => (
              <label key={t} className="relative flex min-h-11 cursor-pointer items-center rounded-full border border-field-border bg-background px-4 text-[15px] font-medium transition-colors hover:border-foreground has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
                <input type="radio" name="ssl" value={t} checked={ssl === t} onChange={() => updatePlans({ ssl: t })} className="absolute inset-0 cursor-pointer opacity-0" />
                {t || "Free Basic SSL"}
              </label>
            ))}
          </div>
          <p className="mt-4 max-w-xl text-foreground/85">{ssl ? <>{ssl}: {SSL_PRICE}. Our sales team confirms the price and brand.</> : "A free basic SSL certificate comes with every web hosting plan."}</p>
        </fieldset>
      </div>
      <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <ShieldScene assembled={assembled} className="h-[300px] lg:h-[min(38svh,360px)]" imageClassName="w-[260px] lg:w-[min(36svh,340px)]" />
        <p data-lock className="mx-auto mt-4 flex w-fit max-w-full items-center gap-3 rounded-full bg-teal-900 px-5 py-3 font-mono text-on-dark shadow-raised"><LockKeyhole aria-hidden className="size-5 shrink-0 text-brand-green" /><span className="truncate"><span className="text-brand-green">https://</span>{domain}</span></p>
        <dl className="mt-6 grid gap-2.5">
          {securityLayers.map((l) => <div key={l.id} data-layer className="grid grid-cols-[4.5rem_1fr] gap-4 rounded-2xl bg-background px-5 py-3"><dt className="font-heading font-semibold text-primary">{l.name}</dt><dd className="text-[15px] leading-6 text-foreground/85">{l.items.join(", ")}</dd></div>)}
        </dl>
      </div>
    </Chapter>
  );
}

export function Story() {
  const pinned = useStoryMode();
  const { hosting, domain } = useBuild();
  return (
    <>
      {pinned && <Director />}
      <BuildLine />
      <ChapterMarkers />
      <div data-pin><NameChapter /></div>
      <div data-pin><ProductsRow /></div>
      <div data-pin>
      <Chapter id="home" n={2} heading="Your home on the web" lead="Slide to the space you need. The window shows your address." grid="lg:items-start">
        <div className="min-w-0 lg:col-start-1 lg:row-start-2"><SliderPanel product="hosting" aside={null} stacked bars={false} /></div>
        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1"><BrowserMock domain={domain} plan={hosting} /></div>
      </Chapter>
      </div>
      <div data-pin><PowerChapter /></div>
      <div data-pin><ProtectionChapter /></div>
      <section id="launch" data-chapter tabIndex={-1} aria-labelledby="launch-title" className="relative scroll-mt-(--v5-bar) bg-accent outline-none">
        <div data-inner className="mx-auto max-w-[1320px] px-5 py-16 lg:px-10 lg:py-20">
          <p className="font-heading text-lg font-semibold text-accent-foreground">Chapter 5</p>
          <h2 id="launch-title" className={cn(title, "mt-2 text-accent-foreground")}>Launch board</h2>
          <p className="text-body-lg mt-4 max-w-2xl text-accent-foreground">Here is everything you built. Each item is ordered on its own in the ADN portal, and nothing is ordered until you confirm it there.</p>
          <LaunchBoard />
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href={versionHref("v5", "/support")} className={cta("solid", "min-h-13 rounded-full px-8 text-base")}>Talk to sales <ArrowRight aria-hidden /></Link>
            <Link href={versionHref("v5", "/pricing")} className={cta("outline", "min-h-13 rounded-full px-8 text-base")}>See all 22 plans</Link>
          </div>
        </div>
      </section>
    </>
  );
}
