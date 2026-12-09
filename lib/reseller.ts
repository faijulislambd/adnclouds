import "server-only";
import { unixToIso } from "@/lib/dates";
import { normalizeDomain } from "@/lib/domain";
import { getEnv } from "@/lib/env";
import { fetchWithRetry, UpstreamError } from "@/lib/http";
import { buildCostTable, type CostTable } from "@/lib/pricing";

export type Availability = "available" | "regthroughus" | "regthroughothers" | "unknown";

export type AvailabilityResult = { domain: string; tld: string; status: Availability };

export type ResellerOrder = { orderId: string; domain: string; expiry?: string; status?: string };

type Params = Record<string, string | number | (string | number)[]>;

const PAGE_SIZE = 500;
const KNOWN_STATUSES: Availability[] = ["available", "regthroughus", "regthroughothers", "unknown"];

/** GET with auth + params in the query string (arrays become repeated params). */
async function resellerGet<T>(base: string, path: string, params: Params): Promise<T> {
  const env = getEnv();
  const qs = new URLSearchParams();
  qs.append("auth-userid", env.RESELLER_AUTH_USERID);
  qs.append("api-key", env.RESELLER_API_KEY);
  for (const [key, value] of Object.entries(params)) {
    for (const v of Array.isArray(value) ? value : [value]) qs.append(key, String(v));
  }

  const res = await fetchWithRetry("reseller", `${base}${path}?${qs.toString()}`, {
    method: "GET",
    headers: { accept: "application/json" },
  });

  let body: unknown;
  try {
    body = await res.json();
  } catch {
    throw new UpstreamError("reseller", "response was not valid JSON");
  }
  const status = (body as { status?: unknown })?.status;
  if (typeof status === "string" && status.toLowerCase() === "error") {
    const message = (body as { message?: unknown }).message;
    throw new UpstreamError("reseller", typeof message === "string" ? message : "request failed");
  }
  return body as T;
}

/** TLDs per availability request, to keep URLs a sensible length. */
const TLD_BATCH = 50;

export async function checkAvailability(name: string, tlds: string[]): Promise<AvailabilityResult[]> {
  const env = getEnv();
  const batches: string[][] = [];
  for (let i = 0; i < tlds.length; i += TLD_BATCH) batches.push(tlds.slice(i, i + TLD_BATCH));
  const responses = await Promise.all(
    batches.map((batch) =>
      resellerGet<Record<string, { status?: string }>>(env.RESELLER_DOMAINCHECK_URL, "/domains/available.json", {
        "domain-name": name,
        tlds: batch,
      }),
    ),
  );
  const body: Record<string, { status?: string }> = Object.assign({}, ...responses);
  return tlds.map((tld) => {
    const domain = `${name}.${tld}`;
    const raw = body?.[domain]?.status?.toLowerCase() as Availability | undefined;
    return { domain, tld, status: raw && KNOWN_STATUSES.includes(raw) ? raw : "unknown" };
  });
}

/** One-year reseller cost prices per TLD (US cents). */
export async function getDomainCostPrices(): Promise<CostTable> {
  const env = getEnv();
  const [mapping, costs] = await Promise.all([
    resellerGet<unknown>(env.RESELLER_BASE_URL, "/products/category-keys-mapping.json", {}),
    resellerGet<unknown>(env.RESELLER_BASE_URL, "/products/reseller-cost-price.json", {}),
  ]);
  return buildCostTable(mapping, costs);
}

type SearchRow = Record<string, string | undefined>;
type SearchPage = { recsonpage?: string; recsindb?: string } & Record<string, SearchRow | string | undefined>;

function rowsOf(page: SearchPage): ResellerOrder[] {
  return Object.entries(page)
    .filter(([key, value]) => /^\d+$/.test(key) && value && typeof value === "object")
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([, value]) => {
      const row = value as SearchRow;
      return {
        orderId: String(row["orders.orderid"] ?? ""),
        domain: normalizeDomain(String(row["entity.description"] ?? "")),
        expiry: unixToIso(row["orders.endtime"]),
        status: row["entity.currentstatus"],
      };
    })
    .filter((o) => o.domain);
}

async function searchAll(params: Params): Promise<ResellerOrder[]> {
  const env = getEnv();
  const orders: ResellerOrder[] = [];
  for (let pageNo = 1; ; pageNo++) {
    const page = await resellerGet<SearchPage>(env.RESELLER_BASE_URL, "/domains/search.json", {
      ...params,
      "no-of-records": PAGE_SIZE,
      "page-no": pageNo,
    });
    const rows = rowsOf(page);
    orders.push(...rows);
    const total = Number(page.recsindb ?? 0);
    if (rows.length === 0 || pageNo * PAGE_SIZE >= total) break;
  }
  return orders;
}

/** All orders whose expiry falls in [start, end] (unix seconds). */
export function searchByExpiry(start: number, end: number): Promise<ResellerOrder[]> {
  return searchAll({ "expiry-date-start": start, "expiry-date-end": end });
}

/** Exact-match lookup of one domain. */
export async function findByDomain(domain: string): Promise<ResellerOrder | undefined> {
  const wanted = normalizeDomain(domain);
  const env = getEnv();
  const page = await resellerGet<SearchPage>(env.RESELLER_BASE_URL, "/domains/search.json", {
    "domain-name": wanted,
    "no-of-records": 10,
    "page-no": 1,
  });
  return rowsOf(page).find((o) => o.domain === wanted);
}

export function getOrderDetails(orderId: string): Promise<Record<string, unknown>> {
  const env = getEnv();
  return resellerGet<Record<string, unknown>>(env.RESELLER_BASE_URL, "/domains/details.json", {
    "order-id": orderId,
    options: "All",
  });
}

/** Field names that may carry a deletion date in order details (unix seconds). */
const DELETION_KEYS = ["deletiontime", "deletiondate", "orders.deletiontime"];

export function extractDeletionDate(details: Record<string, unknown>): string | undefined {
  for (const key of DELETION_KEYS) {
    const iso = unixToIso(details?.[key]);
    if (iso) return iso;
  }
  return undefined;
}
