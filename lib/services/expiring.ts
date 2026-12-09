import { mapLimit } from "@/lib/concurrency";
import { mergeRows } from "@/lib/merge";
import type { ResellerOrder } from "@/lib/reseller";
import { reason, ValidationError } from "@/lib/services/errors";
import { loadInvoices, type InvoiceDeps } from "@/lib/services/invoices";
import type { RowsResponse } from "@/lib/types";
import type { WhmcsClient, WhmcsDomain, WhmcsProduct } from "@/lib/whmcs";

export const CACHE_TTL = 3600;
const MAX_SPAN_SECONDS = 366 * 86400;

export type ExpiringDeps = Pick<InvoiceDeps, "getClientInvoices" | "getInvoiceItems"> & {
  cached: <T>(key: string, ttl: number, fn: () => Promise<T>) => Promise<T>;
  cachedList: <T>(key: string, ttl: number, fn: () => Promise<T[]>) => Promise<T[]>;
  searchByExpiry: (start: number, end: number) => Promise<ResellerOrder[]>;
  getAllDomains: () => Promise<WhmcsDomain[]>;
  getAllProducts: () => Promise<WhmcsProduct[]>;
  getClientDetails: (id: number) => Promise<WhmcsClient>;
  findByDomain: (domain: string) => Promise<ResellerOrder | undefined>;
};

/** Validates ?start=&end= (unix seconds). */
export function parseRange(start: string | null, end: string | null): { start: number; end: number } {
  const s = Number(start);
  const e = Number(end);
  if (!start || !end || !Number.isInteger(s) || !Number.isInteger(e)) {
    throw new ValidationError("start and end must be unix timestamps.");
  }
  if (e < s) throw new ValidationError("The end date must be after the start date.");
  if (e - s > MAX_SPAN_SECONDS) throw new ValidationError("Choose a range of one year or less.");
  return { start: s, end: e };
}

/** Client details for each distinct client id, cached; failures leave the owner blank. */
export async function loadClients(
  deps: Pick<ExpiringDeps, "cached" | "getClientDetails">,
  ids: number[],
): Promise<Map<number, WhmcsClient>> {
  const unique = [...new Set(ids.filter((id) => Number.isFinite(id) && id > 0))];
  const details = await mapLimit(unique, 5, (id) =>
    deps.cached(`whmcs:client:${id}`, CACHE_TTL, () => deps.getClientDetails(id)).catch(() => undefined),
  );
  return new Map(details.filter((c): c is WhmcsClient => !!c).map((c) => [c.id, c]));
}

export function createExpiringService(deps: ExpiringDeps) {
  return async function getExpiring(start: number, end: number): Promise<RowsResponse> {
    const [resellerResult, domainsResult, productsResult] = await Promise.allSettled([
      deps.cached(`reseller:expiry:${start}:${end}`, CACHE_TTL, () => deps.searchByExpiry(start, end)),
      deps.cachedList("whmcs:domains", CACHE_TTL, deps.getAllDomains),
      deps.cachedList("whmcs:products", CACHE_TTL, deps.getAllProducts),
    ]);

    const warnings: string[] = [];
    if (resellerResult.status === "rejected" && domainsResult.status === "rejected") {
      throw resellerResult.reason;
    }
    if (resellerResult.status === "rejected") {
      warnings.push(`Reseller unavailable: ${reason(resellerResult.reason)} — showing WHMCS data only`);
    }
    if (domainsResult.status === "rejected") {
      warnings.push(`WHMCS unavailable: ${reason(domainsResult.reason)} — showing reseller data only`);
    } else if (productsResult.status === "rejected") {
      warnings.push(`WHMCS hosting products unavailable: ${reason(productsResult.reason)}`);
    }

    const reseller = resellerResult.status === "fulfilled" ? [...resellerResult.value] : [];
    const whmcsDomains = domainsResult.status === "fulfilled" ? domainsResult.value : [];
    const products = productsResult.status === "fulfilled" ? productsResult.value : [];

    const preliminary = mergeRows({ reseller, whmcsDomains, products, clients: new Map(), whmcsOnlyRange: { start, end } });
    const inView = new Set(preliminary.map((r) => r.domain));

    // WHMCS bills yearly, but a domain may be registered for several years: its registry
    // expiry then falls outside the range. Look those up individually at the reseller.
    if (resellerResult.status === "fulfilled") {
      const missing = preliminary.filter((r) => !r.inReseller).map((r) => r.domain);
      const found = await mapLimit(missing, 5, (domain) =>
        deps
          .cached(`reseller:domain:${domain}`, CACHE_TTL, async () => (await deps.findByDomain(domain)) ?? null)
          .catch(() => null),
      );
      for (const order of found) if (order) reseller.push(order);
    }
    const clientIds = [...whmcsDomains, ...products].filter((d) => inView.has(d.domain)).map((d) => d.clientId);
    const viewDomains = whmcsDomains.filter((d) => inView.has(d.domain));

    const [clients, { invoices, warning }] = await Promise.all([
      loadClients(deps, clientIds),
      loadInvoices(deps, viewDomains),
    ]);
    if (warning) warnings.push(warning);

    return {
      rows: mergeRows({ reseller, whmcsDomains, products, clients, invoices, whmcsOnlyRange: { start, end } }),
      warnings,
    };
  };
}
