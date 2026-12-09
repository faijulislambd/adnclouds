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
const MAX_CHECKS = 10;
/** Domain line items: Domain (renewal), DomainRegister, DomainTransfer, DomainRenew. Add-ons are excluded. */
const DOMAIN_ITEM = /^Domain(Register|Transfer|Renew)?$/i;

/**
 * Finds the invoice for each WHMCS domain: the newest non-cancelled invoice with a domain
 * line item for it, preferring one due on the domain's next due date.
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
    if (!itemsMemo.has(id)) itemsMemo.set(id, deps.cached(`whmcs:invoice-items:${id}`, ITEMS_TTL, () => deps.getInvoiceItems(id)));
    return itemsMemo.get(id)!;
  };

  await mapLimit([...byClient], 4, async ([clientId, clientDomains]) => {
    if (failure) return; // e.g. a permission error: every other call would fail the same way
    try {
      const list = await deps.cached(`whmcs:invoices:${clientId}`, LIST_TTL, () => deps.getClientInvoices(clientId));
      const usable = list.filter((i) => i.status.toLowerCase() !== "cancelled");
      for (const domain of clientDomains) {
        const candidates = [
          ...usable.filter((i) => i.dueDate && i.dueDate === domain.nextDueDate),
          ...usable.filter((i) => !(i.dueDate && i.dueDate === domain.nextDueDate)),
        ].slice(0, MAX_CHECKS);
        for (const invoice of candidates) {
          const lines = await items(invoice.id);
          if (lines.some((l) => DOMAIN_ITEM.test(l.type) && l.relId === domain.id)) {
            invoices.set(domain.id, { id: invoice.id, number: invoice.number, status: invoice.status });
            break;
          }
        }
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
