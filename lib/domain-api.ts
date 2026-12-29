import { BATCH, PINNED_TLDS, type DomainRow, type DomainStatus } from "./domain";

/*
 * Server only: our Reseller API. Imported by the /api/domains route handlers and nothing else, so the key never
 * reaches the browser.
 *   DOMAIN_API_URL=https://domain.adnclouds.com
 *   DOMAIN_API_KEY=...   (sent as X-API-Key, only when set)
 * Only the fields in DomainRow leave this file. Costs, balances, customers and orders are never passed on.
 */

const TIMEOUT = 8_000;
const DAY = 24 * 60 * 60 * 1000;
const MINUTE = 60 * 1000;

export class UpstreamError extends Error {}

/** The URL is not secret, so it has a default. The key, if any, only ever comes from the environment. */
const base = () => (process.env.DOMAIN_API_URL || "https://domain.adnclouds.com").replace(/\/+$/, "");

async function get<T>(path: string): Promise<T> {
  const key = process.env.DOMAIN_API_KEY;
  let res: Response;
  try {
    res = await fetch(`${base()}${path}`, {
      headers: { Accept: "application/json", ...(key ? { "X-API-Key": key } : {}) },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT),
    });
  } catch (error) {
    console.error("Domain API request failed:", path.split("?")[0], error instanceof Error ? error.name : "unknown");
    throw new UpstreamError("We couldn't reach the domain service.");
  }
  if (!res.ok) {
    console.error("Domain API returned", res.status, "for", path.split("?")[0]);
    throw new UpstreamError("The domain service didn't answer.");
  }
  return (await res.json()) as T;
}

/* ── Sellable extensions: one list for everyone, kept for a day ── */
let tldCache: { at: number; list: Promise<string[]> } | null = null;

/** Every extension we sell, plus .bd and .com.bd (sold by phone), so names like "shop.com.bd" split correctly. */
export function sellableTlds(): Promise<string[]> {
  if (tldCache && Date.now() - tldCache.at < DAY) return tldCache.list;
  const list = get<{ tlds?: { tld?: unknown }[] }>("/v1/tlds").then((data) => {
    // Only real extensions ("com", "com.bd"): the list also carries entries like "*.name".
    const names = (data.tlds ?? []).map((t) => (typeof t.tld === "string" ? t.tld.toLowerCase() : "")).filter((t) => /^[a-z0-9-]+(.[a-z0-9-]+)*$/.test(t));
    if (!names.length) throw new UpstreamError("The domain service sent no extensions.");
    return [...new Set([...names, ...PINNED_TLDS])].sort();
  });
  tldCache = { at: Date.now(), list };
  // A failed fetch is not kept: the next search tries again.
  list.catch(() => {
    if (tldCache?.list === list) tldCache = null;
  });
  return list;
}

/* ── Availability: each name kept for a minute ── */
type Upstream = { domain?: unknown; tld?: unknown; status?: unknown; price?: { action?: unknown; usd?: unknown; bdt?: unknown } | null };
const STATUSES: DomainStatus[] = ["available", "regthroughus", "regthroughothers", "unknown"];
const answers = new Map<string, { at: number; row: DomainRow }>();
const MAX_KEPT = 5_000;

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

function toRow(r: Upstream, sld: string): DomainRow | null {
  const tld = typeof r.tld === "string" ? r.tld.toLowerCase() : null;
  if (!tld) return null;
  const status = STATUSES.includes(r.status as DomainStatus) ? (r.status as DomainStatus) : "unknown";
  // A price is shown only on names that can be registered now.
  const priced = status === "available" && r.price ? r.price : null;
  return {
    domain: typeof r.domain === "string" ? r.domain.toLowerCase() : `${sld}.${tld}`,
    tld,
    status,
    priceBdt: priced ? num(priced.bdt) : null,
    priceUsd: priced ? num(priced.usd) : null,
    action: priced && typeof priced.action === "string" ? priced.action : null,
  };
}

/** Checks one name in several extensions, at most BATCH per upstream call, all calls at once. */
export async function availability(sld: string, tlds: string[]): Promise<DomainRow[]> {
  const now = Date.now();
  const fresh = new Map<string, DomainRow>();
  const missing: string[] = [];
  for (const tld of tlds) {
    const hit = answers.get(`${sld}.${tld}`);
    if (hit && now - hit.at < MINUTE) fresh.set(tld, hit.row);
    else missing.push(tld);
  }
  const chunks: string[][] = [];
  for (let i = 0; i < missing.length; i += BATCH) chunks.push(missing.slice(i, i + BATCH));
  const replies = await Promise.all(
    chunks.map((chunk) => get<{ results?: Upstream[] }>(`/v1/availability?name=${encodeURIComponent(sld)}&tlds=${chunk.map(encodeURIComponent).join(",")}`)),
  );
  for (const reply of replies) {
    for (const r of reply.results ?? []) {
      const row = toRow(r, sld);
      if (!row || !missing.includes(row.tld)) continue;
      fresh.set(row.tld, row);
      answers.set(`${sld}.${row.tld}`, { at: now, row });
    }
  }
  // Keep the cache small: forget the oldest answers first.
  if (answers.size > MAX_KEPT) for (const key of [...answers.keys()].slice(0, answers.size - MAX_KEPT)) answers.delete(key);
  // In the order asked. An extension the API didn't answer for is left out, never guessed.
  return tlds.flatMap((t) => fresh.get(t) ?? []);
}
