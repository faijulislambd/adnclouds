"use client";

import { useState } from "react";
import { ArrowRight, LockKeyhole, Mail, Phone, Smartphone } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { DomainSearch } from "@/components/shared/domain-search";
import { PlanTabs } from "@/components/shared/plan-tabs";
import { SliderPanel } from "@/components/shared/plan-slider";
import { Price } from "@/components/shared/price";
import { PricingCard } from "@/components/shared/pricing-card";
import { contact, links } from "@/lib/data/contact";
import { securityLayers } from "@/lib/data/features";
import { operatingSystems, productKeys, products, type Plan } from "@/lib/data/plans";
import { updatePlans, usePlan, usePlanState } from "@/lib/plan-store";
import { cn } from "@/lib/utils";

/* The interfaces shown on the laptop. The page without 3D uses the very same components as normal HTML,
   where `device` is off and they flow to fit the space they get. */
type ScreenProps = { device?: boolean };

export const EXAMPLE_DOMAIN = "yourbusiness.com";
const frame = (device?: boolean) => (device ? "flex h-full flex-col justify-center p-7 [zoom:1.25]" : "rounded-3xl border border-border bg-background p-5 shadow-raised sm:p-8");
const compactTabs = "[&_[role=tab]]:min-h-14 [&_[role=tab]]:lg:py-1.5 [&_[role=tab]>span]:lg:text-lg";

export function NameScreen({ device }: ScreenProps) {
  const { domain } = usePlanState();
  return (
    <div className={frame(device)}>
      <p className={cn("font-heading font-semibold tracking-tight text-teal-900", device ? "text-4xl" : "text-2xl")}>Find your domain</p>
      <DomainSearch version="v6" className="mt-6" label="Domain name" />
      {domain && <p className="text-[15px] text-ink-body">Saved for your site: <span className="font-mono font-bold text-foreground">{domain}</span></p>}
    </div>
  );
}

export function HostingScreen({ device }: ScreenProps) {
  const { plan } = usePlan("hosting");
  return (
    <div className={cn(device ? "grid h-full grid-cols-[1fr_360px] items-center gap-8 py-3 pr-4 pl-8" : "grid gap-6 rounded-3xl border border-border bg-background p-5 shadow-raised sm:p-8 xl:grid-cols-[1fr_400px] xl:items-center")}>
      <div className="min-w-0">
        <p className="mb-6 font-heading text-lg font-semibold text-teal-900">{products.hosting.short}</p>
        <SliderPanel product="hosting" aside={null} stacked bars={!device} />
      </div>
      {/* The compact padding is the card's own phone layout. Zoom only scales it to the screen. */}
      <div className={device ? "grid h-[694px] [zoom:0.84]" : "grid min-h-[660px]"}><PricingCard key={plan.id} plan={plan} className={cn("page-in", device && "p-5!")} /></div>
    </div>
  );
}

export function VpsScreen({ device }: ScreenProps) {
  const { vps } = usePlanState();
  const { plan } = usePlan(vps);
  const [os, setOs] = useState<(typeof operatingSystems)[number]>("Ubuntu");
  return (
    <div className={device ? "flex h-full flex-col justify-center px-6 py-3 [zoom:1.2]" : "rounded-3xl border border-border bg-background p-5 shadow-raised sm:p-8"}>
      <PlanTabs label="Kind of server" value={vps} onChange={(p) => updatePlans({ product: p })} items={(["shared", "dedicated"] as const).map((k) => ({ value: k, label: products[k].short }))} className={compactTabs}>
        <div className={cn("grid gap-x-10 gap-y-8", device ? "-mt-3 grid-cols-[1fr_270px] gap-x-7!" : "xl:grid-cols-[1fr_280px]")}>
          <SliderPanel product={vps} aside={null} stacked bars={false} />
          <div className="flex flex-col rounded-2xl bg-accent p-5 text-accent-foreground">
            <fieldset>
              <legend className="text-sm">Operating system</legend>
              <div className="mt-2 flex flex-wrap gap-1.5">{operatingSystems.map((o) => <button key={o} type="button" aria-pressed={o === os} onClick={() => setOs(o)} className="min-h-13 rounded-lg bg-background px-3 text-sm font-semibold text-foreground transition-colors aria-pressed:bg-adn-teal aria-pressed:text-on-dark">{o}</button>)}</div>
            </fieldset>
            <dl className="mt-4 grow">{plan.specs.map((s) => <div key={s.key} className="flex min-h-8 items-center justify-between border-t border-accent-foreground/15"><dt className="text-[15px]">{s.label}</dt><dd className="font-mono font-bold">{s.value}</dd></div>)}</dl>
            <a href={plan.href} className={cta("solid", "mt-3 min-h-13 rounded-lg")}>Order {plan.label} <ArrowRight aria-hidden /></a>
          </div>
        </div>
      </PlanTabs>
    </div>
  );
}

export function SecurityScreen({ device }: ScreenProps) {
  const { domain } = usePlanState();
  return (
    <div className={cn("flex flex-col items-center justify-center text-center", device ? "h-full gap-6 p-10" : "gap-6 rounded-3xl border border-border bg-background p-8 shadow-raised")}>
      <span className={cn("flex items-center justify-center rounded-full bg-accent text-primary", device ? "size-40" : "size-32")}><LockKeyhole aria-hidden className={device ? "size-20" : "size-16"} strokeWidth={1.5} /></span>
      <p className={cn("max-w-full font-mono font-bold break-all text-teal-900", device ? "text-4xl" : "text-xl sm:text-3xl")}><span className="text-primary">https://</span>{domain || EXAMPLE_DOMAIN}</p>
      <p className={cn("max-w-2xl text-pretty text-ink-body", device && "text-xl leading-8")}>{securityLayers.map((l) => l.items.join(", ")).join(", ")}. A free basic SSL certificate comes with every web hosting plan.</p>
    </div>
  );
}

const money = (p: Plan) => <><Price value={p.price} className="text-xl text-foreground" /> /{p.period}</>;

export function LaunchScreen({ device }: ScreenProps) {
  const s = usePlanState();
  const hosting = products.hosting.plans[s.index.hosting];
  const vps = products[s.vps].plans[s.index[s.vps]];
  const note = (picked: boolean, popular: boolean) => (picked ? "Your choice" : popular ? "Popular plan" : "");
  const rows = [
    { name: "Domain", value: s.domain || EXAMPLE_DOMAIN, note: s.domain ? "Your name" : "Example name", price: "Price on the portal", href: s.domain ? `${links.domainRegister}&query=${encodeURIComponent(s.domain)}` : links.domainRegister, action: s.domain ? "Order in Portal" : "Find a name" },
    { name: "Web Hosting", value: hosting.label, note: note(s.chosen.includes("hosting"), hosting.popular), price: money(hosting), href: hosting.href, action: "Order in Portal" },
    { name: products[s.vps].short, value: `${vps.label}, ${vps.tier}`, note: note(s.chosen.includes(s.vps), vps.popular), price: money(vps), href: vps.href, action: "Order in Portal" },
  ];
  return (
    <div className={frame(device)}>
      <p className={cn("font-heading font-semibold tracking-tight text-teal-900", device ? "text-3xl" : "text-2xl")}>Your cloud so far</p>
      <ul className="mt-5 border-t border-border">
        {rows.map((r) => (
          <li key={r.name} className={cn("grid items-center gap-x-6 gap-y-2 border-b border-border py-3", device ? "min-h-[84px] grid-cols-[1fr_auto_auto]" : "md:grid-cols-[1fr_auto_auto]")}>
            <div className="min-w-0"><p className="text-sm text-ink-body">{r.name}{r.note && <span className="text-primary"> · {r.note}</span>}</p><p className="font-heading text-xl font-semibold break-words text-foreground">{r.value}</p></div>
            <p className="text-ink-body">{r.price}</p>
            <a href={r.href} className={cta("solid", "rounded-lg")}>{r.action}<span className="sr-only">: {r.name}</span></a>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-ink-body">Each item is ordered on its own. Nothing is ordered until you confirm it in the portal.</p>
    </div>
  );
}

/** Pricing page: one row per product, opening its slider below. */
export function PricesScreen({ device }: ScreenProps) {
  const { product } = usePlanState();
  return (
    <div className={device ? "flex h-full flex-col justify-center px-6 py-4 [zoom:1.25]" : frame()}>
      <PlanTabs label="Product" value={product} onChange={(p) => updatePlans({ product: p })} items={productKeys.map((k) => ({ value: k, label: products[k].short }))} className={compactTabs}>
        <SliderPanel product={product} aside={null} stacked bars={false} />
      </PlanTabs>
    </div>
  );
}

const channels = [{ name: "Hotline", icon: Phone, ...contact.hotline }, { name: "Mobile", icon: Smartphone, ...contact.mobile }, { name: "Email", icon: Mail, ...contact.email }];

export function SupportScreen({ device }: ScreenProps) {
  return (
    <div className={frame(device)}>
      <p className={cn("font-heading font-semibold tracking-tight text-teal-900", device ? "text-4xl" : "text-2xl")}>Talk to a person</p>
      <ul className="mt-6 grid gap-3">
        {channels.map((c) => <li key={c.name}><a href={c.href} className="flex min-h-20 items-center gap-5 rounded-2xl bg-accent px-6 py-3 text-accent-foreground transition-colors hover:bg-adn-teal hover:text-on-dark"><c.icon aria-hidden className="size-6 shrink-0" /><span className="w-20 text-[15px] max-sm:sr-only">{c.name}</span><span className={cn("min-w-0 font-heading font-semibold break-words", device ? "text-3xl" : "text-lg sm:text-2xl")}>{c.label}</span></a></li>)}
      </ul>
    </div>
  );
}
