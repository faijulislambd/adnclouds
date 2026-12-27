"use client";

import { useState } from "react";
import { PricingCard } from "@/components/shared/pricing-card";
import { SlidingTabs } from "@/components/shared/sliding-tabs";
import { hostingPlans, hostingTiers, products, type Plan, type Product } from "@/lib/data/plans";
import { cn } from "@/lib/utils";

export function PlanColumns({ plans, headingLevel }: { plans: Plan[]; headingLevel?: "h3" | "h4" }) {
  return <ul className={cn("grid gap-x-6 gap-y-14 sm:grid-cols-2", plans.length % 4 === 1 || plans.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>{plans.map((p) => <li key={p.id}><PricingCard plan={p} version="v3" headingLevel={headingLevel} /></li>)}</ul>;
}

export function ProductBrowser({ only, initial }: { only: Product[]; initial: Product }) {
  const [product, setProduct] = useState<Product>(initial);
  return (
    <SlidingTabs look="line" label="Product" value={product} onChange={setProduct} items={only.map((k) => ({ value: k, label: products[k].short }))} panelClassName="mt-10">
      <p className="mb-10 text-ink-body">{products[product].blurb}</p>
      <PlanColumns plans={products[product].plans} />
    </SlidingTabs>
  );
}

export function TierBrowser() {
  const [tier, setTier] = useState<(typeof hostingTiers)[number]>("Hosting Basic");
  return (
    <SlidingTabs look="line" label="Hosting tier" value={tier} onChange={setTier} items={hostingTiers.map((t) => ({ value: t, label: t.replace("Hosting ", "") }))} panelClassName="mt-10">
      <PlanColumns plans={hostingPlans.filter((p) => p.tier === tier)} />
    </SlidingTabs>
  );
}
