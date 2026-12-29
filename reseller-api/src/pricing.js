/** Math.ceil that ignores floating-point dust (e.g. 1986.0000000002 → 1986). */
const ceil = (x) => Math.ceil(Math.round(x * 1e6) / 1e6);

/**
 * Cost (US cents) → selling price. USD = cost + markup, rounded up to the cent;
 * BDT = that USD × rate, rounded up to a whole taka.
 */
export function sellingPrice(costCents, { markupPercent, usdToBdt }) {
  const usdCents = ceil((costCents * (100 + markupPercent)) / 100);
  return { usd: usdCents / 100, bdt: ceil((usdCents * usdToBdt) / 100) };
}

function toCents(value) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : undefined;
}

/**
 * Joins products/category-keys-mapping.json (domorder: [{productKey: [tlds]}]) with
 * products/reseller-cost-price.json ({productKey: {addnewdomain: {"1": "11.75"}, ...}})
 * into { tld: { productKey, register, renew, transfer } } with one-year costs in US cents.
 */
export function buildCostTable(mapping, costs) {
  const table = {};
  const groups = mapping?.domorder;
  if (!Array.isArray(groups) || !costs || typeof costs !== "object") return table;
  for (const group of groups) {
    if (!group || typeof group !== "object") continue;
    for (const [productKey, tlds] of Object.entries(group)) {
      const p = costs[productKey];
      if (!p || !Array.isArray(tlds)) continue;
      const entry = {
        productKey,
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

/** Every TLD in the domain product mapping, with its product key, in mapping order. */
export function supportedTldList(mapping) {
  const seen = new Map();
  for (const group of Array.isArray(mapping?.domorder) ? mapping.domorder : []) {
    if (!group || typeof group !== "object") continue;
    for (const [productKey, tlds] of Object.entries(group)) {
      if (!Array.isArray(tlds)) continue;
      for (const tld of tlds) if (typeof tld === "string" && !seen.has(tld.toLowerCase())) seen.set(tld.toLowerCase(), productKey);
    }
  }
  return [...seen].map(([tld, productKey]) => ({ tld, productKey }));
}

const ACTIONS = ["register", "renew", "transfer"];
const ACTION_FOR_STATUS = { available: "register", regthroughus: "renew", regthroughothers: "transfer" };

/** Full price sheet for one TLD: cost and selling price per action. */
export function priceSheet(entry, config) {
  const sheet = { productKey: entry.productKey, costUsd: {}, selling: {} };
  for (const action of ACTIONS) {
    if (!entry[action]) continue;
    sheet.costUsd[action] = entry[action] / 100;
    sheet.selling[action] = sellingPrice(entry[action], config);
  }
  return sheet;
}

/** The selling price that fits an availability status (register / renew / transfer). */
export function quoteFor(status, entry, config) {
  const action = ACTION_FOR_STATUS[status];
  const cents = action && entry?.[action];
  return cents ? { action, ...sellingPrice(cents, config) } : undefined;
}
