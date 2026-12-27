"use client";

import { products } from "@/lib/data/plans";
import { usePlanState } from "@/lib/plan-store";

export const EXAMPLE_DOMAIN = "yourbusiness.com";

/** The visitor's build, with Popular plans and an example name standing in for anything they skipped. */
export function useBuild() {
  const s = usePlanState();
  return {
    domain: s.domain || EXAMPLE_DOMAIN,
    hasDomain: !!s.domain,
    hosting: products.hosting.plans[s.index.hosting],
    hasHosting: s.chosen.includes("hosting"),
    vps: products[s.vps].plans[s.index[s.vps]],
    vpsKind: s.vps,
    hasVps: s.chosen.includes(s.vps),
    ssl: s.ssl,
  };
}
