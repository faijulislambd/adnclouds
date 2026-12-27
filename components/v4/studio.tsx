"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { PlanTabs } from "@/components/shared/plan-tabs";
import { Flip, SliderPanel } from "@/components/shared/plan-slider";
import { Price } from "@/components/shared/price";
import { operatingSystems, planText, productKeys, products } from "@/lib/data/plans";
import { updatePlans, usePlan, usePlanState } from "@/lib/plan-store";

type Os = (typeof operatingSystems)[number];

/** Paper receipt for the chosen plan. It repeats published figures and never adds them up. */
function Receipt({ os }: { os: Os }) {
  const { product, domain } = usePlanState();
  const { plan } = usePlan(product);
  const lines = [
    ...(domain ? [["Domain", domain]] : []),
    ["Plan", plan.label],
    ["Tier", plan.tier],
    ...plan.specs.map((s) => [s.label, s.value]),
    ["System", product === "hosting" ? "CloudLinux OS" : os],
  ];
  return (
    <div className="drop-shadow-[0_10px_18px_rgb(0_57_64_/_0.18)]">
      <section aria-label="Spec receipt" className="receipt-edge bg-paper px-6 py-9 font-mono text-[15px] text-paper-ink">
        <p role="status" className="sr-only">{planText(plan)}</p>
        <p className="text-center text-lg leading-6 font-bold">ADN DigiNet Cloud</p>
        <p className="text-center text-sm text-paper-muted">{products[product].name}</p>
        <dl className="mt-4 border-t border-dashed border-paper-line pt-2">
          {lines.map(([k, v]) => (
            <div key={k} className="flex min-h-8 items-baseline gap-2">
              <dt className="shrink-0 text-paper-muted">{k}</dt>
              <span aria-hidden className="min-w-3 flex-1 border-b border-dotted border-paper-line" />
              <dd className="min-w-0 text-right font-bold break-words"><Flip id={v}>{v}</Flip></dd>
            </div>
          ))}
        </dl>
        <dl className="mt-2 border-t border-dashed border-paper-line pt-3">
          <div className="flex items-baseline justify-between"><dt>Set-up fee</dt><dd><Price value="৳0" /></dd></div>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3">
            <dt className="font-bold">{plan.period === "Year" ? "Yearly total" : "Monthly total"}</dt>
            <dd className="text-right"><Flip id={plan.price}><Price value={plan.price} className="text-[28px] leading-9" /></Flip> <span className="text-sm">/{plan.period}</span></dd>
          </div>
        </dl>
        <a href={plan.href} className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-md bg-teal-800 px-4 font-heading font-semibold text-on-dark transition-colors hover:bg-teal-900">Order this build <ArrowRight aria-hidden className="size-4" /></a>
        <p className="mt-3 text-center text-sm leading-5 text-paper-muted">Nothing is charged here. You confirm in the portal.</p>
      </section>
    </div>
  );
}

/** Version 4's hero: the slider drives a live receipt. */
export function PlanStudio() {
  const { product } = usePlanState();
  const [os, setOs] = useState<Os>("Ubuntu");
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-raised sm:p-6">
      <PlanTabs label="Product" value={product} onChange={(p) => updatePlans({ product: p })} items={productKeys.map((k) => ({ value: k, label: products[k].short }))} className="[&_[role=tab]]:min-h-11 [&_[role=tab]]:lg:px-3 [&_[role=tab]]:lg:py-1.5 [&_[role=tab]>span]:lg:text-lg">
        <div className="grid items-start gap-x-8 gap-y-8 md:grid-cols-[1fr_290px]">
          <div>
            <SliderPanel product={product} aside={null} />
            {product !== "hosting" && (
              <fieldset className="mt-6">
                <legend className="text-sm text-muted-foreground">Operating system</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {operatingSystems.map((o) => <button key={o} type="button" aria-pressed={o === os} onClick={() => setOs(o)} className="min-h-11 rounded-md border border-field-border px-4 text-[15px] font-semibold text-foreground transition-colors hover:border-foreground aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:text-accent-foreground">{o}</button>)}
                </div>
              </fieldset>
            )}
          </div>
          <Receipt os={os} />
        </div>
      </PlanTabs>
    </div>
  );
}
