import Link from "next/link";
import { Phone } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { FloatingImage } from "@/components/shared/floating-image";
import { featureIcons, reasonIcons } from "@/components/shared/icons";
import { PricingCard } from "@/components/shared/pricing-card";
import { Reveal } from "@/components/site/reveal";
import { contact } from "@/lib/data/contact";
import { hostingFeatures, reasons, securityLayers } from "@/lib/data/features";
import type { Plan } from "@/lib/data/plans";
import { cn } from "@/lib/utils";
import { versionHref } from "@/lib/version";

export function PlanGrid({ plans, headingLevel }: { plans: Plan[]; headingLevel?: "h3" | "h4" }) {
  return (
    <ul className={cn("grid gap-4 sm:grid-cols-2", plans.length === 7 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
      {plans.map((p, i) => <Reveal as="li" key={p.id} delay={(i % 3) * 0.04}><PricingCard plan={p} version="v1" headingLevel={headingLevel} /></Reveal>)}
    </ul>
  );
}

export function Reasons() {
  return (
    <ul className="grid gap-x-12 gap-y-8 sm:grid-cols-2">
      {reasons.map((r, i) => {
        const Icon = reasonIcons[r.id];
        return (
          <Reveal as="li" key={r.id} delay={(i % 2) * 0.04} className="flex gap-4 border-t border-border pt-5">
            <Icon aria-hidden className="mt-1 size-5 shrink-0 text-primary" />
            <div><h3 className="font-semibold">{r.title}</h3><p className="mt-1 text-ink-body">{r.body}</p></div>
          </Reveal>
        );
      })}
    </ul>
  );
}

export function SecurityLayers() {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <FloatingImage name="security-layers" glow sizes="(min-width: 1024px) 540px, 90vw" className="mx-auto w-full max-w-[540px]" />
      <ol>
        {securityLayers.map((l) => <li key={l.id} className="border-t border-border py-5 last:border-b"><h3 className="text-lg font-semibold">{l.name}</h3><p className="mt-1 text-ink-body">{l.body}</p><p className="mt-1 font-medium text-foreground">{l.items.join(", ")}</p></li>)}
      </ol>
    </div>
  );
}

export function FeatureGrid() {
  return (
    <ul className="grid gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
      {hostingFeatures.map((f) => {
        const Icon = featureIcons[f.id];
        return (
          <li key={f.id} className="bg-card p-6">
            <Icon aria-hidden className="size-6 text-primary" strokeWidth={1.75} />
            <h3 className="mt-4 font-semibold">{f.title}</h3>
            <p className="mt-1 text-[15px] text-ink-body">{f.body}</p>
          </li>
        );
      })}
    </ul>
  );
}

export function TalkToUs({ title = "Not sure which plan fits?", body = "Tell us what you are building and we will help you size it." }: { title?: string; body?: string }) {
  return (
    <section aria-label="Talk to us" className="pb-16 lg:pb-24">
      <div className="container-site">
        <div className="flex flex-col gap-6 rounded-[28px] bg-accent p-8 text-accent-foreground lg:flex-row lg:items-center lg:justify-between lg:p-12">
          <div><h2 className="text-h2 text-balance">{title}</h2><p className="text-body-lg mt-2">{body}</p></div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <a href={contact.hotline.href} className={cta("solid", "rounded-full")}><Phone aria-hidden /> {contact.hotline.label}</a>
            <Link href={versionHref("v1", "/support")} className={cta("outline", "rounded-full")}>Contact Sales</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
