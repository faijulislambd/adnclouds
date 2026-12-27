"use client";

import { useState } from "react";
import { hostingPlans, hostingTiers, productKeys, products, type Plan, type Product } from "@/lib/data/plans";
import { PlanTabs } from "./plan-tabs";
import { PlanGrid } from "./pricing-card";

/** Product tabs above the full set of cards. */
export function ProductPlans({ only = productKeys, initial = only[0], footer }: { only?: Product[]; initial?: Product; footer?: (plan: Plan) => React.ReactNode }) {
  const [product, setProduct] = useState(initial);
  return (
    <PlanTabs label="Product" value={product} onChange={setProduct} items={only.map((k) => ({ value: k, label: products[k].name, tagline: products[k].tagline }))}>
      <PlanGrid plans={products[product].plans} footer={footer} />
    </PlanTabs>
  );
}

/** Web hosting, one tab per tier. */
export function HostingPlans({ footer }: { footer?: (plan: Plan) => React.ReactNode }) {
  const [tier, setTier] = useState<(typeof hostingTiers)[number]>(hostingTiers[0]);
  return (
    <PlanTabs label="Hosting tier" value={tier} onChange={setTier} items={hostingTiers.map((t) => ({ value: t, label: t }))}>
      <PlanGrid plans={hostingPlans.filter((p) => p.tier === tier)} footer={footer} />
    </PlanTabs>
  );
}
