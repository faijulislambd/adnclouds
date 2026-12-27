"use client";

import { PricingCard } from "@/components/shared/pricing-card";
import { SlidingTabs } from "@/components/shared/sliding-tabs";
import { SpecBars } from "@/components/shared/spec-bars";
import { usePlanPicker } from "@/components/shared/use-plan-picker";
import { products, type Product } from "@/lib/data/plans";
import { cn } from "@/lib/utils";

/** Product tabs, a slider that steps through real plans, live spec bars, and the matching card. */
export function PlanSizer({ initial = "hosting", only, headingLevel }: { initial?: Product; only?: Product[]; headingLevel?: "h2" | "h3" }) {
  const { product, setProduct, index, setIndex, plans, plan } = usePlanPicker(initial);
  const keys = only ?? (Object.keys(products) as Product[]);
  const body = (
    <div className="grid gap-8 rounded-[28px] border border-border bg-card p-5 sm:p-8 lg:grid-cols-[1fr_340px] lg:gap-14">
      <div className="flex flex-col">
        <p className="text-ink-body">{products[product].blurb}</p>
        <label className="mt-8 block">
          <span className="flex items-baseline justify-between gap-4">
            <span className="font-heading text-lg font-semibold text-foreground">Plan size</span>
            <span className="text-sm text-muted-foreground">{index + 1} of {plans.length}</span>
          </span>
          <input type="range" min={0} max={plans.length - 1} step={1} value={index} onChange={(e) => setIndex(Number(e.target.value))} aria-valuetext={`${plan.label}, ${plan.tier}, ${plan.price} per ${plan.period === "Year" ? "year" : "month"}`} className="plan-range mt-3" />
        </label>
        <div aria-hidden className="flex justify-between text-sm text-muted-foreground"><span>{plans[0].label}</span><span>{plans[plans.length - 1].label}</span></div>
        <div className="mt-10 lg:my-auto lg:pt-6"><SpecBars large={plan.specs.length < 3} plan={plan} range={plans} /></div>
      </div>
      <div className={cn(product === "hosting" && "lg:min-h-[590px]")}><PricingCard plan={plan} version="v1" headingLevel={headingLevel} /></div>
    </div>
  );
  if (keys.length === 1) return body;
  return (
    <SlidingTabs label="Product" value={product} onChange={setProduct} items={keys.map((k) => ({ value: k, label: products[k].short }))}>
      {body}
    </SlidingTabs>
  );
}
