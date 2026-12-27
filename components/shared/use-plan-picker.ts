"use client";

import { useState } from "react";
import { operatingSystems, popularIndex, products } from "@/lib/data/plans";

/** VPS configurator: CPU type → RAM → operating system. Keeps the RAM size when the other type offers it. */
export function useVpsConfig() {
  const [type, setTypeState] = useState<"shared" | "dedicated">("shared");
  const [planId, setPlanId] = useState("shared-2");
  const [os, setOs] = useState<(typeof operatingSystems)[number]>("Ubuntu");
  const plans = products[type].plans;
  const plan = plans.find((p) => p.id === planId) ?? plans[popularIndex(type)];
  const setType = (next: "shared" | "dedicated") => {
    setTypeState(next);
    const same = products[next].plans.find((p) => p.specs[0].amount === plan.specs[0].amount);
    setPlanId((same ?? products[next].plans[popularIndex(next)]).id);
  };
  return { type, setType, plans, plan, setPlanId, os, setOs };
}
