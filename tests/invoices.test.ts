import { describe, expect, it, vi } from "vitest";
import { UpstreamError } from "@/lib/http";
import { loadInvoices } from "@/lib/services/invoices";
import type { WhmcsDomain, WhmcsInvoice, WhmcsInvoiceItem } from "@/lib/whmcs";

const cached = <T>(_k: string, _t: number, fn: () => Promise<T>) => fn();
const DUE = "2026-12-14T18:00:00.000Z";
const domain = (id: number, clientId: number, nextDueDate = DUE): WhmcsDomain => ({ id, clientId, domain: `d${id}.com`, status: "Active", nextDueDate });
const inv = (id: number, status: string, dueDate?: string, number = String(id)): WhmcsInvoice => ({ id, number, status, dueDate });

function deps(lists: Record<number, WhmcsInvoice[]>, items: Record<number, WhmcsInvoiceItem[]>) {
  return {
    cached,
    getClientInvoices: vi.fn(async (clientId: number) => lists[clientId] ?? []),
    getInvoiceItems: vi.fn(async (id: number) => items[id] ?? []),
  };
}

describe("loadInvoices", () => {
  it("matches a domain line item by relid, preferring the invoice due on the domain's due date", async () => {
    const d = deps(
      { 7: [inv(30, "Unpaid", "2027-01-01T18:00:00.000Z"), inv(20, "Paid", DUE, "INV-20"), inv(10, "Paid", "2025-12-14T18:00:00.000Z")] },
      { 20: [{ type: "Hosting", relId: 9 }, { type: "Domain", relId: 1 }], 30: [{ type: "Domain", relId: 1 }] },
    );
    const { invoices, warning } = await loadInvoices(d, [domain(1, 7)]);
    expect(warning).toBeUndefined();
    expect(invoices.get(1)).toEqual({ id: 20, number: "INV-20", status: "Paid" });
    expect(d.getInvoiceItems).toHaveBeenCalledTimes(1); // the due-date match is checked first
  });

  it("falls back to the newest invoice that has the domain, skipping cancelled and other domains", async () => {
    const d = deps(
      { 7: [inv(40, "Cancelled", undefined), inv(30, "Unpaid", "2027-03-01T18:00:00.000Z"), inv(25, "Paid", "2026-06-01T18:00:00.000Z")] },
      { 40: [{ type: "DomainRenew", relId: 1 }], 30: [{ type: "Domain", relId: 2 }], 25: [{ type: "DomainRegister", relId: 1 }] },
    );
    const { invoices } = await loadInvoices(d, [domain(1, 7), domain(3, 7)]);
    expect(invoices.get(1)?.id).toBe(25);
    expect(invoices.has(3)).toBe(false);
    expect(d.getClientInvoices).toHaveBeenCalledTimes(1); // one list per client
    expect(d.getInvoiceItems).not.toHaveBeenCalledWith(40);
  });

  it("ignores domain add-on lines such as DNS management", async () => {
    const d = deps({ 7: [inv(30, "Paid", DUE)] }, { 30: [{ type: "DomainAddonDNS", relId: 1 }] });
    expect((await loadInvoices(d, [domain(1, 7)])).invoices.size).toBe(0);
  });

  it("turns a permission error into one warning with a hint", async () => {
    const d = {
      cached,
      getClientInvoices: vi.fn(async () => {
        throw new UpstreamError("whmcs", 'Invalid Permissions: API action "getinvoices" is not allowed');
      }),
      getInvoiceItems: vi.fn(),
    };
    const { invoices, warning } = await loadInvoices(d, [domain(1, 7)]);
    expect(invoices.size).toBe(0);
    expect(warning).toMatch(/^Invoices unavailable: Invalid Permissions.*allow GetInvoices and GetInvoice/);
  });
});
