/** Price maths and price-table parsing. Pure: no network, safe to unit test. */

export type CostCents = { register?: number; renew?: number; transfer?: number };
/** Reseller cost price per TLD, in US cents for one year. */
export type CostTable = Record<string, CostCents>;

export type Price = { usd: number; bdt: number };
export type PriceAction = "register" | "renew" | "transfer";
export type QuotedPrice = Price & { action: PriceAction };

export type PricingConfig = { markupPercent: number; usdToBdt: number };

/** Math.ceil that ignores floating-point dust (e.g. 1986.0000000002 → 1986). */
const ceil = (x: number) => Math.ceil(Math.round(x * 1e6) / 1e6);

/**
 * Cost → selling price. USD is the cost plus the markup, rounded up to the cent;
 * BDT is that USD figure times the rate, rounded up to a whole taka.
 */
export function sellingPrice(costCents: number, { markupPercent, usdToBdt }: PricingConfig): Price {
  const usdCents = ceil((costCents * (100 + markupPercent)) / 100);
  return { usd: usdCents / 100, bdt: ceil((usdCents * usdToBdt) / 100) };
}

function toCents(value: unknown): number | undefined {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : undefined;
}

/**
 * Joins `products/category-keys-mapping.json` (domorder: [{productKey: [tlds]}])
 * with `products/reseller-cost-price.json` ({productKey: {addnewdomain: {"1": "11.75"}, ...}}).
 */
export function buildCostTable(mapping: unknown, costs: unknown): CostTable {
  const table: CostTable = {};
  const groups = (mapping as { domorder?: unknown })?.domorder;
  if (!Array.isArray(groups) || !costs || typeof costs !== "object") return table;
  const priceList = costs as Record<string, Record<string, Record<string, unknown>> | undefined>;

  for (const group of groups) {
    if (!group || typeof group !== "object") continue;
    for (const [key, tlds] of Object.entries(group as Record<string, unknown>)) {
      const p = priceList[key];
      if (!p || !Array.isArray(tlds)) continue;
      const entry: CostCents = {
        register: toCents(p.addnewdomain?.["1"]),
        renew: toCents(p.renewdomain?.["1"]),
        transfer: toCents(p.addtransferdomain?.["1"]),
      };
      if (entry.register === undefined && entry.renew === undefined && entry.transfer === undefined) continue;
      for (const tld of tlds) if (typeof tld === "string") table[tld.toLowerCase()] ??= entry;
    }
  }
  return table;
}

const ACTION_FOR_STATUS: Record<string, PriceAction> = {
  available: "register",
  regthroughus: "renew",
  regthroughothers: "transfer",
};

/** The price that matters for this availability status, if the TLD has one. */
export function quoteFor(status: string, cost: CostCents | undefined, config: PricingConfig): QuotedPrice | undefined {
  const action = ACTION_FOR_STATUS[status];
  const cents = action && cost?.[action];
  return cents ? { action, ...sellingPrice(cents, config) } : undefined;
}
