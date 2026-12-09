import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { json, stubTestEnv } from "./helpers";
import { checkAvailability, extractDeletionDate, findByDomain, getDomainCostPrices, searchByExpiry } from "@/lib/reseller";

beforeEach(stubTestEnv);
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function page(from: number, count: number, total: number) {
  const body: Record<string, unknown> = { recsonpage: String(count), recsindb: String(total) };
  for (let i = 0; i < count; i++) {
    body[String(i + 1)] = {
      "orders.orderid": String(from + i),
      "entity.description": `d${from + i}.com`,
      "orders.endtime": "1765000000",
      "entity.currentstatus": "Active",
    };
  }
  return body;
}

describe("checkAvailability", () => {
  it("sends auth and repeated tlds, defaults missing to unknown", async () => {
    const f = vi.fn().mockResolvedValue(
      json({ "foo.com": { classkey: "domcno", status: "available" }, "foo.net": { status: "regthroughus" } }),
    );
    vi.stubGlobal("fetch", f);
    const res = await checkAvailability("foo", ["com", "net", "org"]);
    const url = String(f.mock.calls[0][0]);
    expect(url.startsWith("https://domaincheck.test/api/domains/available.json?")).toBe(true);
    expect(url).toContain("auth-userid=111");
    expect(url).toContain("api-key=key");
    expect(url).toContain("domain-name=foo");
    expect(url).toContain("tlds=com&tlds=net&tlds=org");
    expect(res).toEqual([
      { domain: "foo.com", tld: "com", status: "available" },
      { domain: "foo.net", tld: "net", status: "regthroughus" },
      { domain: "foo.org", tld: "org", status: "unknown" },
    ]);
  });

  it("turns error bodies into readable errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({ status: "ERROR", message: "Invalid auth" })));
    await expect(checkAvailability("foo", ["com"])).rejects.toThrow("Reseller: Invalid auth");
  });
});

describe("searchByExpiry", () => {
  it("fetches a second page when recsindb is 501", async () => {
    const f = vi.fn().mockResolvedValueOnce(json(page(1, 500, 501))).mockResolvedValueOnce(json(page(501, 1, 501)));
    vi.stubGlobal("fetch", f);
    const orders = await searchByExpiry(100, 200);
    expect(orders).toHaveLength(501);
    expect(f).toHaveBeenCalledTimes(2);
    const first = String(f.mock.calls[0][0]);
    expect(first).toContain("no-of-records=500");
    expect(first).toContain("page-no=1");
    expect(first).toContain("expiry-date-start=100");
    expect(first).toContain("expiry-date-end=200");
    expect(String(f.mock.calls[1][0])).toContain("page-no=2");
    expect(orders[0]).toEqual({
      orderId: "1",
      domain: "d1.com",
      expiry: new Date(1765000000 * 1000).toISOString(),
      status: "Active",
    });
  });

  it("stops after one page when recsindb is exactly 500", async () => {
    const f = vi.fn().mockResolvedValueOnce(json(page(1, 500, 500)));
    vi.stubGlobal("fetch", f);
    expect(await searchByExpiry(1, 2)).toHaveLength(500);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("returns [] for an empty result", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({ recsonpage: "0", recsindb: "0" })));
    expect(await searchByExpiry(1, 2)).toEqual([]);
  });
});

describe("findByDomain", () => {
  it("returns the exact match only", async () => {
    const body = page(1, 2, 2);
    (body["1"] as Record<string, string>)["entity.description"] = "foo.com.bd";
    (body["2"] as Record<string, string>)["entity.description"] = "foo.com";
    const f = vi.fn().mockResolvedValue(json(body));
    vi.stubGlobal("fetch", f);
    const hit = await findByDomain("FOO.com");
    expect(String(f.mock.calls[0][0])).toContain("domain-name=foo.com");
    expect(hit?.domain).toBe("foo.com");
  });
});

describe("extractDeletionDate", () => {
  it("reads the first known deletion key", () => {
    expect(extractDeletionDate({ deletiontime: "1765000000" })).toBe(new Date(1765000000 * 1000).toISOString());
  });
  it("returns undefined when absent", () => {
    expect(extractDeletionDate({ endtime: "1765000000" })).toBeUndefined();
  });
});

describe("checkAvailability batching", () => {
  it("splits many TLDs into batches of 50", async () => {
    const f = vi.fn().mockImplementation(async () => json({}));
    vi.stubGlobal("fetch", f);
    const tlds = Array.from({ length: 120 }, (_, i) => `t${i}`);
    const res = await checkAvailability("foo", tlds);
    expect(f).toHaveBeenCalledTimes(3);
    expect(res).toHaveLength(120);
    expect(res[119]).toEqual({ domain: "foo.t119", tld: "t119", status: "unknown" });
  });
});

describe("getDomainCostPrices", () => {
  it("joins the product mapping with the cost price list", async () => {
    const f = vi.fn(async (url: string) =>
      url.includes("category-keys-mapping")
        ? json({ domorder: [{ domcno: ["com"] }] })
        : json({ domcno: { addnewdomain: { "1": "11.75" }, renewdomain: { "1": "12.00" } } }),
    );
    vi.stubGlobal("fetch", f);
    expect(await getDomainCostPrices()).toEqual({ com: { register: 1175, renew: 1200, transfer: undefined } });
    expect(f.mock.calls.map((c) => String(c[0]).split("?")[0]).sort()).toEqual([
      "https://httpapi.test/api/products/category-keys-mapping.json",
      "https://httpapi.test/api/products/reseller-cost-price.json",
    ]);
  });
});
