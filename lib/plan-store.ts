"use client";

import { useSyncExternalStore } from "react";
import { allPlans, popularIndex, productKeys, products, type Plan, type Product } from "@/lib/data/plans";

/** Everything a visitor has chosen. One store, so sliders, receipts, 3D scenes and summaries always agree. */
export type PlanState = {
  /** Product tab the visitor last opened on a slider. */
  product: Product;
  /** Kind of VPS last looked at. It stays put while the visitor changes a hosting plan. */
  vps: "shared" | "dedicated";
  /** Slider position per product. */
  index: Record<Product, number>;
  /** Products whose slider the visitor has actually moved. */
  chosen: Product[];
  /** The plan the visitor picked last, shown in Version 4's bar. */
  picked: string | null;
  /** Plan ids in Version 4's compare drawer. */
  compare: string[];
  /** A valid domain name the visitor typed. */
  domain: string;
  /** SSL interest, Version 5. */
  ssl: string;
};

export const COMPARE_MAX = 3;
const KEY = "adn-choices-v1";
const initial: PlanState = {
  product: "hosting",
  vps: "shared",
  index: { hosting: popularIndex("hosting"), shared: popularIndex("shared"), dedicated: popularIndex("dedicated") },
  chosen: [],
  picked: null,
  compare: [],
  domain: "",
  ssl: "",
};

const isPlan = (id: unknown): id is string => allPlans.some((p) => p.id === id);
const text = (v: unknown) => (typeof v === "string" ? v.slice(0, 100) : "");

/** Saved data can be old or edited by hand, so every field is checked. */
function parse(raw: string | null): PlanState {
  try {
    const saved = JSON.parse(raw ?? "null") as Partial<PlanState> | null;
    if (!saved || typeof saved !== "object") return initial;
    const index = { ...initial.index };
    for (const k of productKeys) {
      const n = saved.index?.[k];
      if (Number.isInteger(n) && n! >= 0 && n! < products[k].plans.length) index[k] = n!;
    }
    return {
      product: productKeys.find((k) => k === saved.product) ?? initial.product,
      vps: saved.vps === "dedicated" ? "dedicated" : "shared",
      index,
      chosen: productKeys.filter((k) => Array.isArray(saved.chosen) && saved.chosen.includes(k)),
      picked: isPlan(saved.picked) ? saved.picked : null,
      compare: Array.isArray(saved.compare) ? [...new Set(saved.compare.filter(isPlan))].slice(0, COMPARE_MAX) : [],
      domain: text(saved.domain),
      ssl: text(saved.ssl),
    };
  } catch {
    return initial;
  }
}

let state: PlanState | null = null;
const listeners = new Set<() => void>();
const read = () => {
  if (!state) {
    try {
      state = parse(localStorage.getItem(KEY));
    } catch {
      state = initial;
    }
  }
  return state;
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function updatePlans(change: Partial<PlanState> | ((s: PlanState) => Partial<PlanState>)) {
  const s = read();
  const next = typeof change === "function" ? change(s) : change;
  state = { ...s, ...(next.product && next.product !== "hosting" && { vps: next.product }), ...next };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode: choices last until the page is closed.
  }
  listeners.forEach((l) => l());
}

/** The server and the first render use the defaults, so there is never a hydration mismatch. */
export const usePlanState = () => useSyncExternalStore(subscribe, read, () => initial);

/** Current plan of one product, with a setter that also records it as the visitor's choice. */
export function usePlan(product: Product): { plan: Plan; plans: Plan[]; index: number; setIndex: (i: number) => void } {
  const index = usePlanState().index[product];
  const plans = products[product].plans;
  return {
    plan: plans[index],
    plans,
    index,
    setIndex: (i) => choosePlan(plans[Math.min(Math.max(i, 0), plans.length - 1)]),
  };
}

/** Version 5's "Start over": forgets the build, but not Version 4's compare list. */
export const resetBuild = () => updatePlans((s) => ({ ...initial, compare: s.compare }));

export function choosePlan(plan: Plan) {
  updatePlans((s) => ({
    product: plan.product,
    index: { ...s.index, [plan.product]: products[plan.product].plans.indexOf(plan) },
    chosen: [...new Set([...s.chosen, plan.product])],
    picked: plan.id,
  }));
}

export function toggleCompare(id: string) {
  updatePlans((s) => ({ compare: s.compare.includes(id) ? s.compare.filter((c) => c !== id) : [...s.compare, id].slice(0, COMPARE_MAX) }));
}
