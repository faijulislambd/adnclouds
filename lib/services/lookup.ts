import { normalizeDomain } from "@/lib/domain";
import { mergeRows } from "@/lib/merge";
import type { ResellerOrder } from "@/lib/reseller";
import { reason, ValidationError } from "@/lib/services/errors";
import type { ExpiringDeps } from "@/lib/services/expiring";
import { loadClients } from "@/lib/services/expiring";
import { loadInvoices } from "@/lib/services/invoices";
import type { RowsResponse } from "@/lib/types";
import type { WhmcsDomain, WhmcsProduct } from "@/lib/whmcs";

export type LookupDeps = Pick<ExpiringDeps, "getClientDetails" | "getClientInvoices" | "getInvoiceItems"> & {
  findByDomain: (domain: string) => Promise<ResellerOrder | undefined>;
  getDomain: (domain: string) => Promise<WhmcsDomain[]>;
  getProductsByDomain: (domain: string) => Promise<WhmcsProduct[]>;
};

/** Live (uncached) lookup of one domain in both systems. */
export function createLookupService(deps: LookupDeps) {
  const live = { cached: <T>(_k: string, _t: number, fn: () => Promise<T>) => fn() };

  return async function lookupDomain(query: string): Promise<RowsResponse> {
    const domain = normalizeDomain(query ?? "");
    if (!domain || !domain.includes(".") || /\s/.test(domain)) {
      throw new ValidationError("Enter a full domain name, e.g. example.com");
    }

    const [orderResult, domainsResult, productsResult] = await Promise.allSettled([
      deps.findByDomain(domain),
      deps.getDomain(domain),
      deps.getProductsByDomain(domain),
    ]);
    if (orderResult.status === "rejected" && domainsResult.status === "rejected") throw orderResult.reason;

    const warnings: string[] = [];
    if (orderResult.status === "rejected") warnings.push(`Reseller unavailable: ${reason(orderResult.reason)} — showing WHMCS data only`);
    if (domainsResult.status === "rejected") warnings.push(`WHMCS unavailable: ${reason(domainsResult.reason)} — showing reseller data only`);

    const reseller = orderResult.status === "fulfilled" && orderResult.value ? [orderResult.value] : [];
    const whmcsDomains = domainsResult.status === "fulfilled" ? domainsResult.value.filter((d) => d.domain === domain) : [];
    const products = productsResult.status === "fulfilled" ? productsResult.value : [];

    const [clients, { invoices, warning }] = await Promise.all([
      loadClients({ ...live, getClientDetails: deps.getClientDetails }, [...whmcsDomains, ...products].map((d) => d.clientId)),
      loadInvoices({ ...live, getClientInvoices: deps.getClientInvoices, getInvoiceItems: deps.getInvoiceItems }, whmcsDomains),
    ]);
    if (warning) warnings.push(warning);

    return { rows: mergeRows({ reseller, whmcsDomains, products, clients, invoices, whmcsOnlyRange: "all" }), warnings };
  };
}
