"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { PricingCard } from "@/components/shared/pricing-card";
import { SlidingTabs } from "@/components/shared/sliding-tabs";
import { products, type Plan, type Product } from "@/lib/data/plans";
import { cn } from "@/lib/utils";

/** Horizontal scroll-snap row of pricing cards. */
export function PlanRail({ plans, label }: { plans: Plan[]; label: string }) {
  const rail = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();
  const move = (dir: 1 | -1) => rail.current?.scrollBy({ left: dir * 316, behavior: reduce ? "instant" : "smooth" });
  const button = "flex size-11 items-center justify-center rounded-md border border-field-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground";
  return (
    <div role="group" aria-label={label}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">{plans.length} plans, billed {plans[0].period === "Year" ? "yearly" : "monthly"}</p>
        <div className={cn("flex gap-2", plans.length <= 3 && "lg:hidden")}>
          <button type="button" aria-label="Previous plans" onClick={() => move(-1)} className={button}><ChevronLeft aria-hidden className="size-5" /></button>
          <button type="button" aria-label="More plans" onClick={() => move(1)} className={button}><ChevronRight aria-hidden className="size-5" /></button>
        </div>
      </div>
      <ul ref={rail} className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 md:-mx-6 md:scroll-px-6 md:px-6">
        {plans.map((p) => <li key={p.id} className="w-[min(300px,82vw)] shrink-0 snap-start"><PricingCard plan={p} version="v2" /></li>)}
      </ul>
    </div>
  );
}

export function PlanRails({ only, initial = "hosting" }: { only?: Product[]; initial?: Product }) {
  const keys = only ?? (Object.keys(products) as Product[]);
  const [product, setProduct] = useState<Product>(initial);
  return (
    <SlidingTabs look="segment" label="Product" value={product} onChange={setProduct} items={keys.map((k) => ({ value: k, label: products[k].short }))}>
      <PlanRail plans={products[product].plans} label={products[product].name} />
    </SlidingTabs>
  );
}
