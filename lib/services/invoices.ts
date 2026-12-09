import { mapLimit } from "@/lib/concurrency";
import { reason } from "@/lib/services/errors";
import type { WhmcsDomain, WhmcsInvoice, WhmcsInvoiceItem } from "@/lib/whmcs";

export type DomainInvoice = { id: number; number: string; status: string };

export type InvoiceDeps = {
  cached: <T>(key: string, ttl: number, fn: () => Promise<T>) => Promise<T>;
  getClientInvoices: (clientId: number) => Promise<WhmcsInvoice[]>;
  getInvoiceItems: (invoiceId: number) => Promise<WhmcsInvoiceItem[]>;
};

/** Invoice lists change when invoices are paid, so keep them fresher than other data. */
const LIST_TTL = 600;
const ITEMS_TTL = 3600;
/** Invoices opened per domain before giving up. */
const MAX_CHECKS = 12;
/** Domain line items: Domain (renewal), DomainRegister, DomainTransfer, DomainRenew. Add-ons are excluded. */
const DOMAIN_ITEM = /^Domain(Register|Transfer|Renew)?$/i;
const OPEN_STATUSES = new Set(["unpaid", "overdue", "payment pending"]);

/**
 * Start of the period in a line description, e.g.
 * "Domain Renewal - x.com - 1 Year/s (22/12/2026 - 21/12/2027)" → "2026-12-22".
 * Handles dd/mm/yyyy, dd.mm.yyyy, dd-mm-yyyy and yyyy-mm-dd.
 */
export function periodStart(description: string): string | undefined {
  const m = /\((\d{4})-(\d{2})-(\d{2})\s+-|\((\d{2})[/.-](\d{2})[/.-](\d{4})\s+-/.exec(description);
  if (!m) return undefined;
  return m[1] ? `${m[1]}-${m[2]}-${m[3]}` : `${m[6]}-${m[5]}-${m[4]}`;
}

/** WHMCS due dates are stored as Dhaka midnight in UTC; get back the calendar day. */
function dhakaDay(iso?: string): string | undefined {
  if (!iso) return undefined;
  const t = Date.parse(iso);
  return Number.isNaN(t) ? undefined : new Date(t + 6 * 3600_000).toISOString().slice(0, 10);
}

/**
 * The invoice for each WHMCS domain's current due date:
 *  1. the invoice whose domain line covers the period starting on the domain's next due date;
 *  2. otherwise the newest unpaid invoice with a line for the domain.
 * Older paid invoices are never shown. (Invoice due dates are not used: WHMCS can store
 * dates there that do not match the billing period.)
 * Keyed by WHMCS domain id. A failure (e.g. missing API permission) becomes a warning.
 */
export async function loadInvoices(
  deps: InvoiceDeps,
  domains: WhmcsDomain[],
): Promise<{ invoices: Map<number, DomainInvoice>; warning?: string }> {
  const invoices = new Map<number, DomainInvoice>();
  const byClient = new Map<number, WhmcsDomain[]>();
  for (const d of domains) {
    if (!(d.clientId > 0) || !(d.id > 0)) continue;
    byClient.set(d.clientId, [...(byClient.get(d.clientId) ?? []), d]);
  }

  let failure: unknown;
  const itemsMemo = new Map<number, Promise<WhmcsInvoiceItem[]>>();
  const items = (id: number) => {
    if (!itemsMemo.has(id)) itemsMemo.set(id, deps.cached(`whmcs:invoice-items:v2:${id}`, ITEMS_TTL, () => deps.getInvoiceItems(id)));
    return itemsMemo.get(id)!;
  };
  const isOpen = (i: WhmcsInvoice) => OPEN_STATUSES.has(i.status.toLowerCase());

  await mapLimit([...byClient], 4, async ([clientId, clientDomains]) => {
    if (failure) return; // e.g. a permission error: every other call would fail the same way
    try {
      const list = await deps.cached(`whmcs:invoices:${clientId}`, LIST_TTL, () => deps.getClientInvoices(clientId));
      const usable = list.filter((i) => i.status.toLowerCase() !== "cancelled").sort((a, b) => b.id - a.id);
      // Unpaid invoices first: the current renewal invoice is almost always one of them.
      const candidates = [...usable.filter(isOpen), ...usable.filter((i) => !isOpen(i))].slice(0, MAX_CHECKS);

      for (const domain of clientDomains) {
        const due = dhakaDay(domain.nextDueDate);
        let fallback: WhmcsInvoice | undefined;
        let match: WhmcsInvoice | undefined;
        for (const invoice of candidates) {
          const lines = (await items(invoice.id)).filter((l) => DOMAIN_ITEM.test(l.type) && l.relId === domain.id);
          if (!lines.length) continue;
          if (due && lines.some((l) => periodStart(l.description) === due)) {
            match = invoice;
            break;
          }
          if (!fallback && isOpen(invoice)) fallback = invoice;
        }
        const chosen = match ?? fallback;
        if (chosen) invoices.set(domain.id, { id: chosen.id, number: chosen.number, status: chosen.status });
      }
    } catch (err) {
      failure ??= err;
    }
  });

  if (!failure) return { invoices };
  const why = reason(failure);
  const hint = /permission/i.test(why) ? " — allow GetInvoices and GetInvoice for this API credential's role in WHMCS" : "";
  return { invoices, warning: `Invoices unavailable: ${why}${hint}` };
}
