import { describe, expect, it, vi } from "vitest";
import { parseWhmcsDate } from "@/lib/dates";
import { UpstreamError } from "@/lib/http";
import { loadInvoices, periodStart } from "@/lib/services/invoices";
import type { WhmcsDomain, WhmcsInvoice, WhmcsInvoiceItem } from "@/lib/whmcs";

const cached = <T>(_k: string, _t: number, fn: () => Promise<T>) => fn();
const DUE = parseWhmcsDate("2026-12-22")!;
const domain = (id: number, clientId: number, nextDueDate = DUE): WhmcsDomain => ({ id, clientId, domain: `d${id}.com`, status: "Active", nextDueDate });
const inv = (id: number, status: string, due: string): WhmcsInvoice => ({ id, number: String(id), status, dueDate: parseWhmcsDate(due) });
const renewal = (relId: number, from: string, to: string): WhmcsInvoiceItem => ({
  type: "Domain",
  relId,
  description: `Domain Renewal - d${relId}.com - 1 Year/s (${from} - ${to})`,
});

function deps(lists: Record<number, WhmcsInvoice[]>, items: Record<number, WhmcsInvoiceItem[]>) {
  return {
    cached,
    getClientInvoices: vi.fn(async (clientId: number) => lists[clientId] ?? []),
    getInvoiceItems: vi.fn(async (id: number) => items[id] ?? []),
  };
}

describe("periodStart", () => {
  it("reads the first date of the billing period", () => {
    expect(periodStart("Domain Renewal - x.com - 1 Year/s (22/12/2026 - 21/12/2027)")).toBe("2026-12-22");
    expect(periodStart("Domain Registration - x.com - 1 Year/s (2026-12-22 - 2027-12-21)")).toBe("2026-12-22");
    expect(periodStart("DNS Management")).toBeUndefined();
  });
});

describe("loadInvoices", () => {
  // The real case: an old paid invoice carries the domain's due date, the current unpaid one does not.
  const lists = { 7: [inv(50729, "Unpaid", "2027-12-22"), inv(48354, "Paid", "2025-12-22"), inv(45480, "Paid", "2026-12-22")] };
  const items = {
    50729: [renewal(1, "22/12/2026", "21/12/2027")],
    48354: [renewal(1, "22/12/2025", "21/12/2026")],
    45480: [renewal(1, "22/12/2024", "21/12/2025")],
  };

  it("picks the invoice whose period starts on the domain's due date, not the one due that day", async () => {
    const { invoices, warning } = await loadInvoices(deps(lists, items), [domain(1, 7)]);
    expect(warning).toBeUndefined();
    expect(invoices.get(1)).toEqual({ id: 50729, number: "50729", status: "Unpaid" });
  });

  it("shows no invoice when only older paid invoices exist", async () => {
    const { invoices } = await loadInvoices(deps({ 7: lists[7].slice(1) }, items), [domain(1, 7)]);
    expect(invoices.has(1)).toBe(false);
  });

  it("falls back to the newest unpaid invoice when no period matches", async () => {
    const d = deps(
      { 7: [inv(60, "Unpaid", "2027-01-01"), inv(50, "Unpaid", "2026-06-01")] },
      { 60: [{ type: "Domain", relId: 1, description: "Domain Renewal - d1.com" }], 50: [{ type: "DomainRegister", relId: 1, description: "" }] },
    );
    expect((await loadInvoices(d, [domain(1, 7)])).invoices.get(1)?.id).toBe(60);
  });

  it("skips cancelled invoices, other domains and add-on lines, with one list per client", async () => {
    const d = deps(
      { 7: [inv(40, "Cancelled", "2026-12-22"), inv(30, "Unpaid", "2026-12-22")] },
      { 40: [renewal(1, "22/12/2026", "21/12/2027")], 30: [renewal(2, "22/12/2026", "21/12/2027"), { type: "DomainAddonDNS", relId: 1, description: "(22/12/2026 - 21/12/2027)" }] },
    );
    const { invoices } = await loadInvoices(d, [domain(1, 7), domain(3, 7)]);
    expect(invoices.size).toBe(0);
    expect(d.getClientInvoices).toHaveBeenCalledTimes(1);
    expect(d.getInvoiceItems).not.toHaveBeenCalledWith(40);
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
