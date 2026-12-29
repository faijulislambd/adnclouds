import { unixToIso } from "./dates.js";
import { buildCostTable, supportedTldList } from "./pricing.js";

/** An error from the reseller API, safe to show (credentials are redacted). */
export class UpstreamError extends Error {
  constructor(message, { status = 502, notFound = false } = {}) {
    super(message);
    this.name = "UpstreamError";
    this.status = status;
    this.notFound = notFound;
  }
}

const SECRET_PARAMS = /(auth-userid|api-key)=[^&\s"]*/gi;
export const redact = (text) => String(text).replace(SECRET_PARAMS, "$1=***");

/** Messages the reseller API uses for "no such domain/order/customer". */
const NOT_FOUND = /not found|doesn't exist|does not exist|no entity found|invalid (order|customer|domain)/i;

const PAGE_SIZE_MAX = 500;
const TLD_BATCH = 50;
const PRICE_TTL_MS = 3600_000;
/** Fields never passed on to API clients. */
const SENSITIVE_FIELDS = ["domsecret", "pin", "passwd", "salespersonshash"];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const bool = (v) => (v === undefined || v === null || v === "" ? undefined : String(v).toLowerCase() === "true");

/** Removes sensitive keys at any depth. */
export function stripSensitive(value) {
  if (Array.isArray(value)) return value.map(stripSensitive);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([k]) => !SENSITIVE_FIELDS.includes(k.toLowerCase()))
      .map(([k, v]) => [k, stripSensitive(v)]),
  );
}

/** One row of domains/search.json → a clean object. */
export function normalizeOrderRow(row) {
  return {
    orderId: String(row["orders.orderid"] ?? ""),
    domain: String(row["entity.description"] ?? "").toLowerCase(),
    customerId: row["entity.customerid"] ? String(row["entity.customerid"]) : undefined,
    status: row["entity.currentstatus"],
    expiresAt: unixToIso(row["orders.endtime"]),
    createdAt: unixToIso(row["orders.creationtime"]),
    autoRenew: bool(row["orders.autorenew"]),
    privacyProtection: bool(row["orders.privacyprotection"]),
    locks: {
      reseller: bool(row["orders.resellerlock"]),
      customer: bool(row["orders.customerlock"]),
      transfer: bool(row["orders.transferlock"]),
    },
    productKey: row["entitytype.entitytypekey"],
    productName: row["entitytype.entitytypename"],
  };
}

/** Numbered rows ("1", "2", …) of a search response, in order. */
function rowsOf(page) {
  return Object.entries(page ?? {})
    .filter(([k, v]) => /^\d+$/.test(k) && v && typeof v === "object")
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([, v]) => v);
}

export function createResellerClient(config, { fetchImpl = globalThis.fetch, timeoutMs = 20_000, attempts = 3, baseDelayMs = 500 } = {}) {
  /** GET with auth in the query string; arrays become repeated params. Retries network errors, 429 and 5xx. */
  async function get(path, params = {}, base = config.baseUrl) {
    const qs = new URLSearchParams({ "auth-userid": config.authUserId, "api-key": config.apiKey });
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      for (const v of Array.isArray(value) ? value : [value]) qs.append(key, String(v));
    }
    const url = `${base}${path}?${qs}`;

    let lastError;
    for (let attempt = 0; attempt < attempts; attempt++) {
      if (attempt) await sleep(baseDelayMs * 2 ** (attempt - 1));
      let res;
      try {
        res = await fetchImpl(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(timeoutMs) });
      } catch (err) {
        lastError = new UpstreamError(`Reseller API unreachable: ${redact(err?.message ?? err)}`, { status: 504 });
        continue;
      }
      const text = await res.text();
      let body;
      try {
        body = JSON.parse(text);
      } catch {
        body = undefined;
      }
      const isError = typeof body?.status === "string" && body.status.toLowerCase() === "error";
      const message = redact(isError ? body.message ?? "request failed" : text.slice(0, 200));
      if (res.ok && !isError && body !== undefined) return body;
      if (res.ok && body === undefined) throw new UpstreamError("Reseller API returned a non-JSON response");
      lastError = new UpstreamError(`Reseller API: ${message}`, { notFound: NOT_FOUND.test(message) });
      if (!(res.status === 429 || res.status >= 500) || isError) throw lastError;
    }
    throw lastError;
  }

  /** domains/search.json, one page. */
  async function searchDomains({ page = 1, limit = 100, status, customerId, name, expiry, creation } = {}) {
    const body = await get("/domains/search.json", {
      "no-of-records": Math.min(Math.max(limit, 10), PAGE_SIZE_MAX),
      "page-no": page,
      status,
      "customer-id": customerId,
      "domain-name": name,
      "expiry-date-start": expiry?.start,
      "expiry-date-end": expiry?.end,
      "creation-date-start": creation?.start,
      "creation-date-end": creation?.end,
    });
    return { total: Number(body.recsindb ?? 0), page, limit, domains: rowsOf(body).map(normalizeOrderRow) };
  }

  /** Every page of domains/search.json (for expiry lists). */
  async function searchAllDomains(filters) {
    const first = await searchDomains({ ...filters, page: 1, limit: PAGE_SIZE_MAX });
    const pages = Math.ceil(first.total / PAGE_SIZE_MAX);
    const rest = [];
    for (let p = 2; p <= pages; p++) rest.push(await searchDomains({ ...filters, page: p, limit: PAGE_SIZE_MAX }));
    return [first, ...rest].flatMap((r) => r.domains);
  }

  /** domains/available.json, batched 50 TLDs per call. */
  async function availability(name, tlds) {
    const batches = [];
    for (let i = 0; i < tlds.length; i += TLD_BATCH) batches.push(tlds.slice(i, i + TLD_BATCH));
    // At most 4 requests at a time, so checking every TLD doesn't flood the reseller API.
    const responses = new Array(batches.length);
    let next = 0;
    const worker = async () => {
      while (next < batches.length) {
        const i = next++;
        responses[i] = await get("/domains/available.json", { "domain-name": name, tlds: batches[i] }, config.domainCheckUrl);
      }
    };
    await Promise.all(Array.from({ length: Math.min(4, batches.length) }, worker));
    const merged = Object.assign({}, ...responses);
    return tlds.map((tld) => {
      const domain = `${name}.${tld}`;
      const raw = merged[domain];
      const status = String(raw?.status ?? "unknown").toLowerCase();
      return { domain, tld, status, productKey: raw?.classkey };
    });
  }

  const domainByName = async (domain) =>
    stripSensitive(await get("/domains/details-by-name.json", { "domain-name": domain, options: "All" }));
  /** For ids outside this reseller account (or nonexistent) the API answers "not allowed"; report that as not found. */
  const lookup = async (what, id, fn) => {
    try {
      return stripSensitive(await fn());
    } catch (err) {
      if (err instanceof UpstreamError && /not allowed to perform this action/i.test(err.message)) {
        throw new UpstreamError(`${what} ${id} not found in this reseller account`, { notFound: true });
      }
      throw err;
    }
  };
  const orderDetails = (orderId) => lookup("Order", orderId, () => get("/domains/details.json", { "order-id": orderId, options: "All" }));
  const customerDetails = (customerId) =>
    lookup("Customer", customerId, () => get("/customers/details-by-id.json", { "customer-id": customerId }));

  async function searchCustomers({ page = 1, limit = 100, name, email, company, status } = {}) {
    const body = await get("/customers/search.json", {
      "no-of-records": Math.min(Math.max(limit, 10), PAGE_SIZE_MAX),
      "page-no": page,
      name,
      username: email,
      "company-name": company,
      status,
    });
    return {
      total: Number(body.recsindb ?? 0),
      page,
      limit,
      customers: rowsOf(body).map((r) => ({
        customerId: String(r["customer.customerid"] ?? ""),
        name: r["customer.name"],
        company: r["customer.company"],
        email: r["customer.username"],
        phone: [r["customer.telnocc"], r["customer.telno"]].filter(Boolean).join(" ") || undefined,
        city: r["customer.city"],
        country: r["customer.country"],
        status: r["customer.customerstatus"],
        totalReceipts: r["customer.totalreceipts"] !== undefined ? Number(r["customer.totalreceipts"]) : undefined,
      })),
    };
  }

  async function balance() {
    const b = await get("/billing/reseller-balance.json", { "reseller-id": config.authUserId });
    return {
      currency: b.sellingcurrencysymbol,
      balance: Number(b.sellingcurrencybalance),
      lockedBalance: Number(b.sellingcurrencylockedbalance),
    };
  }

  /** Fetches once per hour per key; concurrent callers share the same request. Failures aren't cached. */
  const cache = new Map();
  function cachedFor(key, fn) {
    const hit = cache.get(key);
    if (hit && hit.expires > Date.now()) return hit.promise;
    const promise = fn().catch((err) => {
      cache.delete(key);
      throw err;
    });
    cache.set(key, { promise, expires: Date.now() + PRICE_TTL_MS });
    return promise;
  }
  const productMapping = () => cachedFor("mapping", () => get("/products/category-keys-mapping.json"));
  const costPrices = () => cachedFor("costs", () => get("/products/reseller-cost-price.json"));

  /** Cost table per TLD (the price list is large and rarely changes, so it's cached for an hour). */
  async function costTable() {
    const [mapping, costs] = await Promise.all([productMapping(), costPrices()]);
    return buildCostTable(mapping, costs);
  }

  /** Every TLD this reseller account can sell: [{ tld, productKey }]. */
  const supportedTlds = async () => supportedTldList(await productMapping());

  return {
    get,
    searchDomains,
    searchAllDomains,
    availability,
    domainByName,
    orderDetails,
    customerDetails,
    searchCustomers,
    balance,
    costTable,
    supportedTlds,
  };
}
