import { normalizeDomain } from "@/lib/domain";
import type { ResellerOrder } from "@/lib/reseller";
import type { DomainRow } from "@/lib/types";
import type { WhmcsClient, WhmcsDomain, WhmcsProduct } from "@/lib/whmcs";

// WHMCS registrar modules that talk to this reseller account ("stargate" is ResellerClub's current module).
const RESELLER_FAMILY = /stargate|resellerclub|logicboxes|netearthone|resellerone/i;

/** True when WHMCS says another registrar handles the domain. */
export function isExternalRegistrar(registrar?: string): boolean {
  const r = registrar?.trim();
  return !!r && !RESELLER_FAMILY.test(r);
}

const time = (iso?: string) => (iso ? Date.parse(iso) : Number.NEGATIVE_INFINITY);

/** Prefer status "Active", then the latest next due date. */
function pickBest<T extends { status: string; nextDueDate?: string }>(items: T[] | undefined): T | undefined {
  if (!items?.length) return undefined;
  return [...items].sort((a, b) => {
    const active = Number(b.status === "Active") - Number(a.status === "Active");
    return active || time(b.nextDueDate) - time(a.nextDueDate);
  })[0];
}

function groupBy<T>(items: T[], key: (t: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    if (!k) continue;
    const list = map.get(k);
    if (list) list.push(item);
    else map.set(k, [item]);
  }
  return map;
}

export function mergeRows(input: {
  reseller: ResellerOrder[];
  whmcsDomains: WhmcsDomain[];
  products: WhmcsProduct[];
  clients: Map<number, WhmcsClient>;
  /** Invoice per WHMCS domain id. */
  invoices?: Map<number, { id: number; number: string; status: string }>;
  /** Which WHMCS-only domains to add: those due in a range, or "all". */
  whmcsOnlyRange?: { start: number; end: number } | "all";
}): DomainRow[] {
  const { reseller, whmcsDomains, products, clients, invoices, whmcsOnlyRange } = input;
  const whmcsByDomain = groupBy(whmcsDomains, (d) => normalizeDomain(d.domain));
  const productsByDomain = groupBy(products, (p) => normalizeDomain(p.domain));

  const build = (domain: string, order?: ResellerOrder): DomainRow => {
    const w = pickBest(whmcsByDomain.get(domain));
    const hosting = pickBest(productsByDomain.get(domain));
    const clientId = w?.clientId ?? hosting?.clientId;
    const client = clientId !== undefined ? clients.get(clientId) : undefined;
    const invoice = w ? invoices?.get(w.id) : undefined;
    return {
      domain,
      resellerExpiry: order?.expiry,
      resellerStatus: order?.status,
      whmcsDomainDue: w?.nextDueDate,
      whmcsStatus: w?.status,
      invoiceId: invoice?.id,
      invoiceNumber: invoice?.number,
      invoiceStatus: invoice?.status,
      ownerName: client?.name || undefined,
      company: client?.company,
      phone: client?.phone,
      email: client?.email,
      hostingPackage: hosting?.name || undefined,
      hostingDue: hosting?.nextDueDate,
      hostingStatus: hosting?.status,
      inReseller: !!order,
      inWhmcs: !!w || !!hosting,
      externalRegistrar: !order && isExternalRegistrar(w?.registrar),
    };
  };

  const rows = new Map<string, DomainRow>();
  for (const order of reseller) {
    const domain = normalizeDomain(order.domain);
    if (domain && !rows.has(domain)) rows.set(domain, build(domain, order));
  }

  if (whmcsOnlyRange) {
    for (const [domain, list] of whmcsByDomain) {
      if (rows.has(domain)) continue;
      if (whmcsOnlyRange !== "all") {
        const due = pickBest(list)?.nextDueDate;
        const t = due ? Date.parse(due) / 1000 : NaN;
        if (!(t >= whmcsOnlyRange.start && t <= whmcsOnlyRange.end)) continue;
      }
      rows.set(domain, build(domain));
    }
    // Domain search: a domain WHMCS only knows as a hosting product (registered elsewhere).
    if (whmcsOnlyRange === "all") {
      for (const domain of productsByDomain.keys()) if (!rows.has(domain)) rows.set(domain, build(domain));
    }
  }

  return [...rows.values()].sort(
    (a, b) => time(a.resellerExpiry ?? a.whmcsDomainDue) - time(b.resellerExpiry ?? b.whmcsDomainDue),
  );
}
