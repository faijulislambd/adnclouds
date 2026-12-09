import { describe, expect, it, vi } from "vitest";
import { createAvailabilityService, ValidationError } from "@/lib/services/availability";
import { createExpiringService } from "@/lib/services/expiring";
import { createLookupService } from "@/lib/services/lookup";
import { parseRange } from "@/lib/services/expiring";
import { UpstreamError } from "@/lib/http";

const passthrough = {
  cached: <T>(_k: string, _t: number, fn: () => Promise<T>) => fn(),
  cachedList: <T>(_k: string, _t: number, fn: () => Promise<T[]>) => fn(),
};

const order = (domain: string, orderId = domain) => ({ orderId, domain, expiry: "2026-12-10T00:00:00.000Z", status: "Active" });
const wd = (domain: string, clientId: number) => ({ id: clientId, clientId, domain, status: "Active", nextDueDate: "2026-12-14T18:00:00.000Z" });

function expiringDeps(over: Record<string, unknown> = {}) {
  return {
    ...passthrough,
    searchByExpiry: vi.fn(async () => [order("a.com"), order("b.com"), order("c.com")]),
    getAllDomains: vi.fn(async () => [wd("a.com", 1), wd("b.com", 1), wd("c.com", 2)]),
    getAllProducts: vi.fn(async () => []),
    getClientDetails: vi.fn(async (id: number) => ({ id, name: `Client ${id}` })),
    getClientInvoices: vi.fn(async () => []),
    getInvoiceItems: vi.fn(async () => []),
    findByDomain: vi.fn(async () => undefined),
    ...over,
  };
}

describe("getExpiring", () => {
  it("degrades to reseller rows with a warning when WHMCS fails", async () => {
    const deps = expiringDeps({
      getAllDomains: vi.fn(async () => {
        throw new UpstreamError("whmcs", "Authentication Failed");
      }),
    });
    const res = await createExpiringService(deps)(1, 2);
    expect(res.rows.map((r) => r.domain)).toEqual(["a.com", "b.com", "c.com"]);
    expect(res.rows.every((r) => !r.inWhmcs)).toBe(true);
    expect(res.warnings).toHaveLength(1);
    expect(res.warnings[0]).toMatch(/^WHMCS unavailable/);
  });

  it("throws when both systems fail", async () => {
    const boom = vi.fn(async () => {
      throw new Error("down");
    });
    const deps = expiringDeps({ searchByExpiry: boom, getAllDomains: boom });
    await expect(createExpiringService(deps)(1, 2)).rejects.toThrow();
  });

  it("fetches client details once per distinct client", async () => {
    const deps = expiringDeps();
    const res = await createExpiringService(deps)(1, 2);
    expect(deps.getClientDetails).toHaveBeenCalledTimes(2);
    expect(res.rows.find((r) => r.domain === "c.com")?.ownerName).toBe("Client 2");
  });
});

describe("parseRange", () => {
  it("rejects missing, reversed and over-long ranges", () => {
    expect(() => parseRange(null, "5")).toThrow(ValidationError);
    expect(() => parseRange("10", "5")).toThrow(ValidationError);
    expect(() => parseRange("0", String(367 * 86400))).toThrow(ValidationError);
    expect(parseRange("10", "20")).toEqual({ start: 10, end: 20 });
  });
});

describe("availability", () => {
  it("normalises a typed domain and adds its TLD", async () => {
    const checkAvailability = vi.fn(async () => []);
    const check = createAvailabilityService({ checkAvailability, logAvailability: vi.fn(async () => {}) });
    await check("Foo.COM", ["net"]);
    expect(checkAvailability).toHaveBeenCalledWith("foo", ["net", "com"]);
  });

  it("rejects TLDs outside the allow-list", async () => {
    const check = createAvailabilityService({ checkAvailability: vi.fn(), logAvailability: vi.fn() });
    await expect(check("foo", ["museum"])).rejects.toBeInstanceOf(ValidationError);
  });

  it("rejects invalid names", async () => {
    const check = createAvailabilityService({ checkAvailability: vi.fn(), logAvailability: vi.fn() });
    await expect(check("foo bar", ["com"])).rejects.toBeInstanceOf(ValidationError);
    await expect(check("", ["com"])).rejects.toBeInstanceOf(ValidationError);
  });
});

describe("lookupDomain", () => {
  it("returns a WHMCS-only match with a warning when the reseller fails", async () => {
    const lookup = createLookupService({
      findByDomain: vi.fn(async () => {
        throw new UpstreamError("reseller", "timeout");
      }),
      getDomain: vi.fn(async () => [wd("x.com", 3)]),
      getProductsByDomain: vi.fn(async () => []),
      getClientDetails: vi.fn(async (id: number) => ({ id, name: "X" })),
      getClientInvoices: vi.fn(async () => []),
      getInvoiceItems: vi.fn(async () => []),
    });
    const res = await lookup("https://www.X.com/");
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0]).toMatchObject({ domain: "x.com", inReseller: false, inWhmcs: true, ownerName: "X" });
    expect(res.warnings[0]).toMatch(/^Reseller unavailable/);
  });

  it("returns no rows when neither system knows the domain", async () => {
    const lookup = createLookupService({
      findByDomain: vi.fn(async () => undefined),
      getDomain: vi.fn(async () => []),
      getProductsByDomain: vi.fn(async () => []),
      getClientDetails: vi.fn(),
      getClientInvoices: vi.fn(async () => []),
      getInvoiceItems: vi.fn(async () => []),
    });
    expect((await lookup("none.com")).rows).toEqual([]);
  });
});

describe("availability logging", () => {
  it("does not wait for the availability log", async () => {
    const check = createAvailabilityService({
      checkAvailability: vi.fn(async () => []),
      logAvailability: () => new Promise<void>(() => {}),
    });
    const result = await Promise.race([check("foo", ["com"]), new Promise((r) => setTimeout(() => r("blocked"), 100))]);
    expect(result).toEqual({ results: [], warnings: [] });
  });
});

describe("lookupDomain hosting-only", () => {
  it("finds a domain that WHMCS only knows as a hosting product", async () => {
    const getClientDetails = vi.fn(async (id: number) => ({ id, name: "Host Owner" }));
    const lookup = createLookupService({
      findByDomain: vi.fn(async () => undefined),
      getDomain: vi.fn(async () => []),
      getProductsByDomain: vi.fn(async () => [{ id: 1, clientId: 4, domain: "hosted.com", name: "Business", status: "Active" }]),
      getClientDetails,
      getClientInvoices: vi.fn(async () => []),
      getInvoiceItems: vi.fn(async () => []),
    });
    const res = await lookup("hosted.com");
    expect(res.rows[0]).toMatchObject({ domain: "hosted.com", ownerName: "Host Owner", inReseller: false, inWhmcs: true });
  });
});

describe("getExpiring reseller lookup for WHMCS-only rows", () => {
  it("fills reseller expiry for WHMCS-due domains whose registry expiry is outside the range", async () => {
    const findByDomain = vi.fn(async (d: string) =>
      d === "multi.com" ? { orderId: "9", domain: "multi.com", expiry: "2027-07-03T00:00:00.000Z", status: "Active" } : undefined,
    );
    const deps = {
      ...expiringDeps({
        searchByExpiry: vi.fn(async () => []),
        getAllDomains: vi.fn(async () => [
          { id: 1, clientId: 1, domain: "multi.com", status: "Active", nextDueDate: "2026-12-06T00:00:00.000Z" },
          { id: 2, clientId: 1, domain: "gone.com", status: "Active", nextDueDate: "2026-12-06T00:00:00.000Z" },
        ]),
      }),
      findByDomain,
    };
    const start = Date.parse("2026-12-01T00:00:00+06:00") / 1000;
    const end = Date.parse("2027-01-01T00:00:00+06:00") / 1000 - 1;
    const res = await createExpiringService(deps)(start, end);
    const multi = res.rows.find((r) => r.domain === "multi.com");
    expect(multi).toMatchObject({ inReseller: true, resellerExpiry: "2027-07-03T00:00:00.000Z" });
    expect(res.rows.find((r) => r.domain === "gone.com")?.inReseller).toBe(false);
    expect(findByDomain).toHaveBeenCalledTimes(2);
  });
});

describe("availability pricing", () => {
  const results = [
    { domain: "foo.com", tld: "com", status: "available" as const },
    { domain: "foo.net", tld: "net", status: "regthroughus" as const },
    { domain: "foo.xyz", tld: "xyz", status: "available" as const },
  ];
  const pricing = () => ({ markupPercent: 30, usdToBdt: 130 });

  it("adds the marked-up price for the action that fits each status", async () => {
    const check = createAvailabilityService({
      checkAvailability: vi.fn(async () => results),
      logAvailability: vi.fn(async () => {}),
      getCostPrices: async () => ({ com: { register: 1175, renew: 1175 }, net: { register: 1250, renew: 1300 } }),
      pricing,
    });
    const res = await check("foo", ["com", "net", "xyz"]);
    expect(res.warnings).toEqual([]);
    expect(res.results[0].price).toEqual({ action: "register", usd: 15.28, bdt: 1987 });
    expect(res.results[1].price).toEqual({ action: "renew", usd: 16.9, bdt: 2197 });
    expect(res.results[2].price).toBeUndefined();
  });

  it("still answers, with a warning, when prices cannot be loaded", async () => {
    const check = createAvailabilityService({
      checkAvailability: vi.fn(async () => results),
      logAvailability: vi.fn(async () => {}),
      getCostPrices: async () => {
        throw new UpstreamError("reseller", "timeout");
      },
      pricing,
    });
    const res = await check("foo", ["com"]);
    expect(res.results).toHaveLength(3);
    expect(res.results.every((r) => !("price" in r))).toBe(true);
    expect(res.warnings).toEqual(["Prices are unavailable right now (timeout)."]);
  });
});
