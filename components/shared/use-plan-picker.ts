"use client";

import { useState } from "react";
import { operatingSystems, products, type Plan, type Product } from "@/lib/data/plans";

const popularIndex = (plans: Plan[]) => Math.max(plans.findIndex((p) => p.popular), 0);

/** Product tab + position within that product's plans. */
export function usePlanPicker(initial: Product = "hosting") {
  const [product, setProductState] = useState<Product>(initial);
  const [index, setIndex] = useState(() => popularIndex(products[initial].plans));
  const plans = products[product].plans;
  const setProduct = (next: Product) => {
    setProductState(next);
    setIndex(popularIndex(products[next].plans));
  };
  return { product, setProduct, index, setIndex, plans, plan: plans[index] };
}

/** VPS configurator: CPU type → RAM → operating system. Keeps the RAM size when the other type offers it. */
export function useVpsConfig() {
  const [type, setTypeState] = useState<"shared" | "dedicated">("shared");
  const [planId, setPlanId] = useState("shared-2");
  const [os, setOs] = useState<(typeof operatingSystems)[number]>("Ubuntu");
  const plans = products[type].plans;
  const plan = plans.find((p) => p.id === planId) ?? plans[popularIndex(plans)];
  const setType = (next: "shared" | "dedicated") => {
    setTypeState(next);
    const same = products[next].plans.find((p) => p.specs[0].amount === plan.specs[0].amount);
    setPlanId((same ?? products[next].plans[popularIndex(products[next].plans)]).id);
  };
  return { type, setType, plans, plan, setPlanId, os, setOs };
}
