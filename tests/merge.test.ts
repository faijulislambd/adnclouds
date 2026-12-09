import { describe, expect, it } from "vitest";
import { isExternalRegistrar, mergeRows } from "@/lib/merge";
import type { ResellerOrder } from "@/lib/reseller";
import type { WhmcsClient, WhmcsDomain, WhmcsProduct } from "@/lib/whmcs";

const unix = (iso: string) => Date.parse(iso) / 1000;
const DEC = { start: unix("2026-12-01T00:00:00+06:00"), end: unix("2027-01-01T00:00:00+06:00") - 1 };

const order = (domain: string, expiry = "2026-12-10T00:00:00.000Z"): ResellerOrder => ({
  orderId: `o-${domain}`,
  domain,
  expiry,
  status: "Active",
});
const wDomain = (p: Partial<WhmcsDomain> & { domain: string }): WhmcsDomain => ({
  id: 1,
  clientId: 7,
  status: "Active",
  nextDueDate: "2026-12-14T18:00:00.000Z",
  registrar: "resellerclub",
  ...p,
});
const product = (p: Partial<WhmcsProduct> & { domain: string }): WhmcsProduct => ({
  id: 1,
  clientId: 7,
  name: "Starter",
  status: "Active",
  nextDueDate: "2027-01-01T18:00:00.000Z",
  ...p,
});
const clients = new Map<number, WhmcsClient>([[7, { id: 7, name: "Rahim Uddin", phone: "+880.1711", email: "r@x.bd" }]]);

describe("mergeRows", () => {
  it("joins case-insensitively and fills WHMCS owner + hosting", () => {
    const rows = mergeRows({
      reseller: [order("foo.com")],
      whmcsDomains: [wDomain({ domain: "foo.com" })],
      products: [
        product({ domain: "foo.com", name: "Old", status: "Terminated", nextDueDate: "2027-06-01T18:00:00.000Z" }),
        product({ domain: "FOO.com".toLowerCase(), name: "Business", status: "Active" }),
      ],
      clients,
      invoices: new Map([[1, { id: 55, number: "INV-55", status: "Unpaid" }]]),
      whmcsOnlyRange: DEC,
    });
    expect(rows).toEqual([
      {
        domain: "foo.com",
        resellerExpiry: "2026-12-10T00:00:00.000Z",
        resellerStatus: "Active",
        whmcsDomainDue: "2026-12-14T18:00:00.000Z",
        whmcsStatus: "Active",
        invoiceId: 55,
        invoiceNumber: "INV-55",
        invoiceStatus: "Unpaid",
        ownerName: "Rahim Uddin",
        phone: "+880.1711",
        email: "r@x.bd",
        hostingPackage: "Business",
        hostingDue: "2027-01-01T18:00:00.000Z",
        hostingStatus: "Active",
        inReseller: true,
        inWhmcs: true,
        externalRegistrar: false,
      },
    ]);
  });

  it("keeps reseller-only domains with WHMCS fields empty", () => {
    const [row] = mergeRows({ reseller: [order("bar.net")], whmcsDomains: [], products: [], clients });
    expect(row.inWhmcs).toBe(false);
    expect(row.ownerName).toBeUndefined();
    expect(row.whmcsDomainDue).toBeUndefined();
  });

  it("adds WHMCS-only domains due inside the range, and skips those outside", () => {
    const rows = mergeRows({
      reseller: [],
      whmcsDomains: [
        wDomain({ id: 2, domain: "in.com.bd", registrar: "btcl" }),
        wDomain({ id: 3, domain: "out.com", nextDueDate: "2027-02-01T18:00:00.000Z" }),
      ],
      products: [],
      clients,
      whmcsOnlyRange: DEC,
    });
    expect(rows.map((r) => r.domain)).toEqual(["in.com.bd"]);
    expect(rows[0].inReseller).toBe(false);
    expect(rows[0].externalRegistrar).toBe(true);
  });

  it("prefers the Active WHMCS domain when duplicates exist", () => {
    const [row] = mergeRows({
      reseller: [order("dup.com")],
      whmcsDomains: [
        wDomain({ id: 1, domain: "dup.com", status: "Cancelled", nextDueDate: "2027-05-01T18:00:00.000Z" }),
        wDomain({ id: 2, domain: "dup.com", status: "Active" }),
      ],
      products: [],
      clients,
    });
    expect(row.whmcsStatus).toBe("Active");
  });

  it("sorts by expiry (reseller first, else WHMCS due)", () => {
    const rows = mergeRows({
      reseller: [order("late.com", "2026-12-20T00:00:00.000Z"), order("early.com", "2026-12-02T00:00:00.000Z")],
      whmcsDomains: [wDomain({ domain: "mid.com", nextDueDate: "2026-12-10T00:00:00.000Z", registrar: "" })],
      products: [],
      clients,
      whmcsOnlyRange: DEC,
    });
    expect(rows.map((r) => r.domain)).toEqual(["early.com", "mid.com", "late.com"]);
  });
});

describe("isExternalRegistrar", () => {
  it("recognises reseller-family modules and blanks", () => {
    expect(isExternalRegistrar("resellerclub")).toBe(false);
    expect(isExternalRegistrar("LogicBoxes")).toBe(false);
    expect(isExternalRegistrar("")).toBe(false);
    expect(isExternalRegistrar(undefined)).toBe(false);
    expect(isExternalRegistrar("btcl")).toBe(true);
  });
});

describe("mergeRows whmcsOnlyRange 'all'", () => {
  it("includes WHMCS-only domains regardless of due date", () => {
    const rows = mergeRows({
      reseller: [],
      whmcsDomains: [wDomain({ domain: "nodue.com", nextDueDate: undefined })],
      products: [],
      clients,
      whmcsOnlyRange: "all",
    });
    expect(rows.map((r) => r.domain)).toEqual(["nodue.com"]);
  });
});

describe("mergeRows hosting-only domains", () => {
  it("adds a row for a domain that only has a WHMCS product when range is 'all'", () => {
    const rows = mergeRows({
      reseller: [],
      whmcsDomains: [],
      products: [product({ domain: "hosted.com", clientId: 7, name: "Business" })],
      clients,
      whmcsOnlyRange: "all",
    });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ domain: "hosted.com", inWhmcs: true, ownerName: "Rahim Uddin", hostingPackage: "Business" });
  });
});

describe("stargate registrar and company", () => {
  it("treats the stargate module as this reseller", () => {
    expect(isExternalRegistrar("stargate")).toBe(false);
  });
  it("carries the client company onto the row", () => {
    const [row] = mergeRows({
      reseller: [order("co.com")],
      whmcsDomains: [wDomain({ domain: "co.com" })],
      products: [],
      clients: new Map([[7, { id: 7, name: "Rahim", company: "Rahim Traders Ltd" }]]),
    });
    expect(row.company).toBe("Rahim Traders Ltd");
  });
});
