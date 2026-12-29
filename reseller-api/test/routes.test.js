import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { json, startApp } from "./helpers.js";

const searchRow = (n, domain) => ({
  "orders.orderid": String(n),
  "entity.description": domain,
  "entity.customerid": "7",
  "entity.currentstatus": "Active",
  "orders.endtime": String(1765000000 + n),
});

const routes = {
  "/domains/available.json": (u) => {
    const body = {};
    for (const tld of u.searchParams.getAll("tlds")) body[`foo.${tld}`] = { status: tld === "com" ? "regthroughus" : "available", classkey: "k" };
    return json(body);
  },
  "/products/category-keys-mapping.json": () => json({ domorder: [{ domcno: ["com"] }, { dotnet: ["net"] }] }),
  "/products/reseller-cost-price.json": () =>
    json({ domcno: { addnewdomain: { 1: "11.75" }, renewdomain: { 1: "11.75" } }, dotnet: { addnewdomain: { 1: "12.50" } } }),
  "/domains/search.json": (u) => {
    const page = Number(u.searchParams.get("page-no"));
    const size = Number(u.searchParams.get("no-of-records"));
    if (size === 500) {
      // 501 results: a full first page and one more on page 2.
      const rows = page === 1 ? Array.from({ length: 500 }, (_, i) => searchRow(i + 2, `d${i + 2}.com`)) : [searchRow(1, "first.com")];
      return json({ recsindb: "501", recsonpage: String(rows.length), ...Object.fromEntries(rows.map((r, i) => [String(i + 1), r])) });
    }
    return json({ recsindb: "1", recsonpage: "1", 1: searchRow(9, "foo.com") });
  },
  "/domains/details-by-name.json": (u) =>
    u.searchParams.get("domain-name") === "foo.com"
      ? json({ domainname: "foo.com", orderid: "9", domsecret: "EPP-SECRET", currentstatus: "Active" })
      : json({ status: "ERROR", message: "Website doesn't exist for missing.com" }, 500),
  "/domains/details.json": () => json({ status: "ERROR", message: "You are not allowed to perform this action" }, 500),
  "/customers/details-by-id.json": () => json({ customerid: "7", name: "Rahim", pin: "1234", useremail: "r@x.bd" }),
  "/customers/search.json": () =>
    json({ recsindb: "1", 1: { "customer.customerid": "7", "customer.name": "Rahim", "customer.username": "r@x.bd", "customer.telnocc": "880", "customer.telno": "1711" } }),
  "/billing/reseller-balance.json": () => json({ sellingcurrencysymbol: "USD", sellingcurrencybalance: "120.5", sellingcurrencylockedbalance: "0" }),
};

let app;
before(async () => {
  app = await startApp(routes);
});
after(() => app.close());

describe("auth", () => {
  it("is open for /health only", async () => {
    assert.equal((await app.request("/health", { key: null })).status, 200);
    assert.equal((await app.request("/v1/balance", { key: null })).status, 401);
    assert.equal((await app.request("/v1/balance", { key: "wrong-key" })).status, 401);
  });
  it("never sends credentials anywhere but the reseller API", async () => {
    await app.request("/v1/balance");
    const last = app.calls.at(-1);
    assert.equal(last.searchParams.get("auth-userid"), "111");
    assert.equal(last.host, "httpapi.test");
  });
});

describe("GET /v1/availability", () => {
  it("returns status and the selling price for the right action", async () => {
    const { status, body } = await app.request("/v1/availability?name=foo&tlds=com,.net,org");
    assert.equal(status, 200);
    assert.deepEqual(body.results[0].price, { action: "renew", usd: 15.28, bdt: 1987 });
    assert.deepEqual(body.results[1].price, { action: "register", usd: 16.25, bdt: 2113 });
    assert.equal(body.results[2].price, undefined); // no price for .org in the fake list
    assert.equal(app.calls.find((u) => u.host === "domaincheck.test").host, "domaincheck.test");
  });
  it("validates input", async () => {
    assert.equal((await app.request("/v1/availability?name=foo.com&tlds=com")).status, 400);
    assert.equal((await app.request("/v1/availability?name=foo&tlds=bad_tld")).status, 400);
  });
});

describe("GET /v1/prices", () => {
  it("returns cost and selling prices, and lists unknown TLDs", async () => {
    const { body } = await app.request("/v1/prices?tlds=com,xyz");
    assert.deepEqual(body.prices.com.costUsd, { register: 11.75, renew: 11.75 });
    assert.deepEqual(body.prices.com.selling.register, { usd: 15.28, bdt: 1987 });
    assert.deepEqual(body.missing, ["xyz"]);
    assert.equal(body.markupPercent, 30);
  });
});

describe("domains", () => {
  it("lists expiring domains across pages, soonest first", async () => {
    const { status, body } = await app.request("/v1/domains/expiring?month=2026-12");
    assert.equal(status, 200);
    assert.equal(body.count, 501);
    assert.equal(body.domains[0].domain, "first.com");
    const search = app.calls.filter((u) => u.pathname.endsWith("/domains/search.json"));
    assert.equal(search.at(-1).searchParams.get("expiry-date-start"), String(Date.parse("2026-12-01T00:00:00+06:00") / 1000));
  });
  it("requires a range for /expiring and validates it", async () => {
    assert.equal((await app.request("/v1/domains/expiring")).status, 400);
    assert.equal((await app.request("/v1/domains/expiring?month=26-12")).status, 400);
  });
  it("pages and filters /domains", async () => {
    const { body } = await app.request("/v1/domains?status=Active&limit=50&page=2&customerId=7");
    const u = app.calls.at(-1);
    assert.equal(u.searchParams.get("no-of-records"), "50");
    assert.equal(u.searchParams.get("page-no"), "2");
    assert.equal(u.searchParams.get("customer-id"), "7");
    assert.equal(body.domains[0].orderId, "9");
    assert.equal((await app.request("/v1/domains?limit=5000")).status, 400);
  });
  it("returns domain details without the EPP secret, and 404 for unknown domains", async () => {
    const { body } = await app.request("/v1/domains/FOO.com");
    assert.equal(body.details.orderid, "9");
    assert.equal("domsecret" in body.details, false);
    assert.equal((await app.request("/v1/domains/missing.com")).status, 404);
    assert.equal((await app.request("/v1/domains/not_a_domain")).status, 400);
  });
  it("reports orders outside the account as not found", async () => {
    const { status, body } = await app.request("/v1/orders/1");
    assert.equal(status, 404);
    assert.match(body.error, /Order 1 not found/);
    assert.equal((await app.request("/v1/orders/abc")).status, 400);
  });
});

describe("customers and balance", () => {
  it("returns customer details without the PIN", async () => {
    const { body } = await app.request("/v1/customers/7");
    assert.equal(body.name, "Rahim");
    assert.equal("pin" in body, false);
  });
  it("searches customers", async () => {
    const { body } = await app.request("/v1/customers?name=Rahim");
    // Empty fields are left out of the JSON.
    assert.deepEqual(body.customers[0], { customerId: "7", name: "Rahim", email: "r@x.bd", phone: "880 1711" });
  });
  it("returns the balance as numbers", async () => {
    assert.deepEqual((await app.request("/v1/balance")).body, { currency: "USD", balance: 120.5, lockedBalance: 0 });
  });
});

describe("errors", () => {
  it("returns 404 JSON for unknown routes and never leaks the API key", async () => {
    const failing = await startApp({ "/billing/reseller-balance.json": () => json({ status: "ERROR", message: "Bad key api-key=secret-key" }, 500) });
    try {
      const { status, body } = await failing.request("/v1/balance");
      assert.equal(status, 502);
      assert.equal(body.error.includes("secret-key"), false);
      assert.equal((await failing.request("/v1/nope")).status, 404);
    } finally {
      await failing.close();
    }
  });
});

describe("key in the URL", () => {
  it("is refused unless ALLOW_KEY_IN_QUERY is on", async () => {
    const res = await app.request(`/v1/balance?key=${encodeURIComponent("test-access-key-0123456789")}`, { key: null });
    assert.equal(res.status, 401);
    assert.match(res.body.error, /ALLOW_KEY_IN_QUERY/);
  });
  it("is accepted when ALLOW_KEY_IN_QUERY is on", async () => {
    const open = await startApp(routes, { configOverrides: { allowKeyInQuery: true } });
    try {
      assert.equal((await open.request("/v1/balance?key=test-access-key-0123456789", { key: null })).status, 200);
      assert.equal((await open.request("/v1/balance?key=wrong-key-wrong-key", { key: null })).status, 401);
    } finally {
      await open.close();
    }
  });
});

describe("open mode (no API_ACCESS_KEY)", () => {
  it("serves /v1 without a key and allows any origin with CORS *", async () => {
    const open = await startApp(routes, { configOverrides: { accessKey: "", corsOrigins: ["*"] } });
    try {
      assert.equal((await open.request("/v1/balance", { key: null })).status, 200);
      const res = await fetch(open.base + "/v1/balance", { headers: { origin: "http://localhost:3000" } });
      assert.equal(res.headers.get("access-control-allow-origin"), "*");
    } finally {
      await open.close();
    }
  });
});

describe("all TLDs", () => {
  it("checks every supported TLD when tlds is left out or is 'all'", async () => {
    for (const path of ["/v1/availability?name=foo", "/v1/availability?name=foo&tlds=all"]) {
      const { status, body } = await app.request(path);
      assert.equal(status, 200);
      assert.equal(body.count, 2);
      assert.deepEqual(body.results.map((r) => [r.tld, r.status, r.price?.action]), [
        ["com", "regthroughus", "renew"],
        ["net", "available", "register"],
      ]);
    }
  });
  it("lists supported TLDs, optionally with prices and a search filter", async () => {
    assert.deepEqual((await app.request("/v1/tlds")).body, {
      count: 2,
      tlds: [
        { tld: "com", productKey: "domcno" },
        { tld: "net", productKey: "dotnet" },
      ],
    });
    const priced = (await app.request("/v1/tlds?prices=true&search=.co")).body;
    assert.equal(priced.count, 1);
    assert.deepEqual(priced.tlds[0].prices.register, { usd: 15.28, bdt: 1987 });
  });
});
