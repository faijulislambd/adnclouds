import { Check } from "lucide-react";
import type { Plan } from "@/lib/data/plans";
import { cn } from "@/lib/utils";
import { productIcons } from "./icons";
import { Price } from "./price";

/**
 * ADN's pricing card, measured from adndiginet.com on 2026-12-27. Identical in every version: change it here only.
 * The one difference from the live site is text contrast: dark teal on green fills, and strong green on white.
 */
export function PricingCard({ plan, className, headingLevel: H = "h3" }: { plan: Plan; className?: string; headingLevel?: "h2" | "h3" | "h4" }) {
  const Icon = productIcons[plan.product];
  return (
    <article data-popular={plan.popular || undefined} className={cn("relative flex h-full flex-col gap-4 bg-card p-5 text-left text-card-foreground md:p-8 lg:p-10", plan.popular && "border-2 border-brand-green", className)}>
      {plan.popular && <p className="mx-auto rounded-xl bg-brand-green px-3 py-2 font-heading text-sm font-medium text-on-green shadow-sm md:absolute md:top-5 md:right-5">Popular</p>}
      <div className={"flex items-center gap-4 sm:gap-6"}>
        <span className="flex size-[72px] shrink-0 items-center justify-center rounded-xl bg-accent text-primary"><Icon aria-hidden className="size-9" strokeWidth={1.5} /></span>
        <H className="min-w-0 font-heading">
          <span className={cn("block text-base font-normal text-muted-foreground", plan.popular && "md:pr-12")}>{plan.label}</span>
          <span className="block text-xl leading-7 font-semibold text-foreground">{plan.tier}</span>
        </H>
      </div>
      <p className="mt-6 flex flex-wrap items-baseline gap-x-2 font-heading text-foreground">
        <Price value={plan.price} brand className="text-3xl leading-tight lg:text-4xl" /> /{plan.period}
      </p>
      <p className="font-heading font-bold text-foreground">What&apos;s included</p>
      <ul className="grow space-y-3 pb-2 font-heading text-base leading-6 text-foreground">
        {plan.included.map((f) => (
          <li key={f} className="flex gap-3">
            <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full bg-check text-on-check"><Check className="size-3.5" strokeWidth={3} /></span>
            {f}
          </li>
        ))}
      </ul>
      <a
        href={plan.href}
        className={cn(
          "mt-auto flex min-h-[68px] items-center justify-center rounded-md border-2 border-brand-green px-5 text-center font-heading font-bold transition-colors duration-150 hover:border-teal-800 hover:bg-teal-800 hover:text-on-dark",
          plan.popular ? "bg-brand-green text-on-green" : "text-primary",
        )}
      >
        Get Started <span className="sr-only">with {plan.label}, {plan.tier}</span>
      </a>
    </article>
  );
}

/** Three cards per row on desktop, with any leftovers centred, like the live site. */
export function PlanGrid({ plans, headingLevel, footer }: { plans: readonly Plan[]; headingLevel?: "h3" | "h4"; footer?: (plan: Plan) => React.ReactNode }) {
  return (
    <ul className="flex flex-wrap justify-center gap-8">
      {plans.map((p) => <li key={p.id} className="flex w-full flex-col md:w-[calc(50%-1rem)] xl:w-[calc((100%-4rem)/3)]"><PricingCard plan={p} headingLevel={headingLevel} className={footer && "h-auto grow"} />{footer?.(p)}</li>)}
    </ul>
  );
}
