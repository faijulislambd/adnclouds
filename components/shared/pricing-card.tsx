import { CircleCheck } from "lucide-react";
import type { Plan } from "@/lib/data/plans";
import type { Version } from "@/lib/version";
import { cn } from "@/lib/utils";
import { cta } from "./cta";
import { productIcons } from "./icons";
import { Price } from "./price";

/** Same structure in every version. Only these classes differ. */
const looks: Record<Version, { card: string; popular: string; tile: string; badge: string; price: string; button: string }> = {
  v1: {
    card: "rounded-3xl border border-border bg-card p-6",
    popular: "border-2 border-primary shadow-raised",
    tile: "size-11 rounded-xl bg-accent text-accent-foreground",
    badge: "rounded-full bg-primary px-3 py-1 text-primary-foreground",
    price: "text-[32px]",
    button: "rounded-full",
  },
  v2: {
    card: "rounded-lg border border-border bg-card p-6",
    popular: "border-primary",
    tile: "size-10 rounded-md border border-border bg-background text-primary",
    badge: "rounded-sm border border-primary px-2 py-0.5 font-mono text-primary",
    price: "text-[30px]",
    button: "rounded-md",
  },
  v3: {
    card: "rounded-none border-t-2 border-foreground bg-background pt-6 pb-2",
    popular: "border-t-4 border-primary bg-muted px-5 pb-6",
    tile: "size-11 rounded-full bg-foreground text-background",
    badge: "rounded-none bg-foreground px-2.5 py-1 text-background",
    price: "text-[36px]",
    button: "rounded-none",
  },
};

export function PricingCard({ plan, version, className, headingLevel: H = "h3" }: { plan: Plan; version: Version; className?: string; headingLevel?: "h2" | "h3" | "h4" }) {
  const s = looks[version];
  const Icon = productIcons[plan.product];
  return (
    <article className={cn("relative flex h-full flex-col text-card-foreground", s.card, plan.popular && s.popular, className)}>
      <div className="flex items-start justify-between gap-3">
        <span className={cn("inline-flex items-center justify-center", s.tile)}><Icon aria-hidden className="size-5" /></span>
        {plan.popular && <span className={cn("text-xs font-semibold", s.badge)}>Popular</span>}
      </div>
      <H className="mt-5">
        <span className="block font-sans text-sm font-medium text-muted-foreground">{plan.label}</span>
        <span className="mt-0.5 block font-heading text-xl font-semibold text-foreground">{plan.tier}</span>
      </H>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-1.5">
        <Price value={plan.price} className={cn("leading-tight text-foreground", s.price)} />
        <span className="text-sm text-muted-foreground">/{plan.period}</span>
      </p>
      <a href={plan.href} className={cta(plan.popular ? "solid" : "outline", cn("mt-5 w-full", s.button))}>
        Get Started <span className="sr-only">with {plan.label}, {plan.tier}</span>
      </a>
      <p className="mt-6 text-sm font-semibold text-foreground">What&apos;s included</p>
      <ul className="mt-3 space-y-2.5 text-sm text-foreground/85">
        {plan.included.map((f) => (
          <li key={f} className="flex gap-2.5"><CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" /> {f}</li>
        ))}
      </ul>
    </article>
  );
}
