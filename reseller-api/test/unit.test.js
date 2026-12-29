import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readConfig } from "../src/config.js";
import { parseDateRange } from "../src/dates.js";
import { buildCostTable, quoteFor, sellingPrice } from "../src/pricing.js";
import { normalizeOrderRow, redact, stripSensitive } from "../src/reseller.js";

const pricing = { markupPercent: 30, usdToBdt: 130 };

describe("config", () => {
  it("lists every missing variable at once", () => {
    assert.throws(() => readConfig({}), /RESELLER_AUTH_USERID is required[\s\S]*RESELLER_API_KEY is required/);
  });
  it("treats the access key as optional", () => {
    assert.equal(readConfig({ RESELLER_AUTH_USERID: "1", RESELLER_API_KEY: "k" }).accessKey, "");
  });
  it("applies defaults and rejects short access keys", () => {
    const c = readConfig({ RESELLER_AUTH_USERID: "1", RESELLER_API_KEY: "k", API_ACCESS_KEY: "x".repeat(16) });
    assert.equal(c.baseUrl, "https://httpapi.com/api");
    assert.deepEqual(c.pricing, pricing);
    assert.equal(c.port, 4000);
    assert.throws(() => readConfig({ RESELLER_AUTH_USERID: "1", RESELLER_API_KEY: "k", API_ACCESS_KEY: "short" }), /at least 16/);
  });
});

describe("parseDateRange", () => {
  it("turns a month into Dhaka-midnight unix seconds", () => {
    assert.deepEqual(parseDateRange({ month: "2026-12" }), {
      start: Date.parse("2026-12-01T00:00:00+06:00") / 1000,
      end: Date.parse("2027-01-01T00:00:00+06:00") / 1000 - 1,
    });
  });
  it("includes the whole last day of a from/to range", () => {
    const r = parseDateRange({ from: "2026-12-01", to: "2026-12-01" });
    assert.equal(r.end - r.start, 86399);
  });
  it("rejects bad input", () => {
    assert.throws(() => parseDateRange({ month: "2026-13" }), RangeError);
    assert.throws(() => parseDateRange({ from: "2026-02-30", to: "2026-03-01" }), RangeError);
    assert.throws(() => parseDateRange({ from: "2026-12-10", to: "2026-12-01" }), RangeError);
    assert.throws(() => parseDateRange({ from: "2026-01-01", to: "2027-06-01" }), RangeError);
    assert.equal(parseDateRange({}), undefined);
  });
});

describe("pricing", () => {
  it("adds the markup, rounds USD up to the cent and BDT up to the taka", () => {
    assert.deepEqual(sellingPrice(1175, pricing), { usd: 15.28, bdt: 1987 });
    assert.deepEqual(sellingPrice(1066, pricing), { usd: 13.86, bdt: 1802 });
    assert.deepEqual(sellingPrice(1000, pricing), { usd: 13, bdt: 1690 });
  });
  it("builds a per-TLD cost table and quotes by status", () => {
    const table = buildCostTable(
      { domorder: [{ domcno: ["com"] }, { thirdleveldotin: ["co.in"] }] },
      { domcno: { addnewdomain: { 1: "11.75" }, renewdomain: { 1: "12.00" } }, thirdleveldotin: { addtransferdomain: { 1: "9.01" } } },
    );
    assert.deepEqual(table.com, { productKey: "domcno", register: 1175, renew: 1200, transfer: undefined });
    assert.equal(quoteFor("available", table.com, pricing).action, "register");
    assert.equal(quoteFor("regthroughus", table.com, pricing).usd, 15.6);
    assert.equal(quoteFor("regthroughothers", table["co.in"], pricing).usd, 11.72);
    assert.equal(quoteFor("unknown", table.com, pricing), undefined);
  });
});

describe("reseller helpers", () => {
  it("redacts credentials and strips sensitive fields at any depth", () => {
    assert.equal(redact("x?auth-userid=1&api-key=abc"), "x?auth-userid=***&api-key=***");
    assert.deepEqual(stripSensitive({ a: 1, domsecret: "s", contact: { pin: "1", name: "n" } }), { a: 1, contact: { name: "n" } });
  });
  it("normalises a search row", () => {
    const row = normalizeOrderRow({
      "orders.orderid": "42",
      "entity.description": "Foo.COM",
      "entity.customerid": "7",
      "entity.currentstatus": "Active",
      "orders.endtime": "1765000000",
      "orders.autorenew": "false",
      "orders.transferlock": "true",
    });
    assert.equal(row.domain, "foo.com");
    assert.equal(row.expiresAt, new Date(1765000000 * 1000).toISOString());
    assert.equal(row.autoRenew, false);
    assert.equal(row.locks.transfer, true);
  });
});
