import type { Plan } from "./data/plans";

/** "৳1,90,939" → 190939. Prices stay display strings everywhere else; this is only for differences. */
export const priceValue = (price: string) => Number(price.replace(/[^\d]/g, ""));

/** South Asian grouping, the same style as the price strings: ৳1,90,939. */
export const taka = (n: number) => `৳${Math.round(n).toLocaleString("en-IN")}`;

const num = (n: number) => String(Math.round(n * 100) / 100);

function specName(plan: Plan, key: Plan["specs"][number]["key"], amount: number) {
  if (key === "memory") return plan.product === "hosting" ? "GB virtual memory" : "GB RAM";
  if (key === "storage") return "GB storage";
  if (key === "bandwidth") return "TB bandwidth";
  if (plan.product === "shared") return amount === 1 ? "shared CPU" : "shared CPUs";
  return amount === 1 ? "core" : "cores";
}

/**
 * What a plan adds over the next smaller one in the same range, worked out from the real data:
 * "+2 GB RAM", "+1 core", "+৳2,340/month". Unchanged specs are left out. The smallest plan has no differences.
 */
export function planDiff(plan: Plan, smaller: Plan | undefined): string[] {
  if (!smaller || smaller.product !== plan.product) return [];
  const out: string[] = [];
  plan.specs.forEach((s, i) => {
    const d = s.amount - (smaller.specs[i]?.amount ?? s.amount);
    if (d === 0) return;
    out.push(`${d > 0 ? "+" : "−"}${num(Math.abs(d))} ${specName(plan, s.key, Math.abs(d))}`);
  });
  const price = priceValue(plan.price) - priceValue(smaller.price);
  if (price !== 0) out.push(`${price > 0 ? "+" : "−"}${taka(Math.abs(price))}/${plan.period === "Year" ? "year" : "month"}`);
  return out;
}
