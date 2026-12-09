import { describe, expect, it } from "vitest";
import { buildCostTable, quoteFor, sellingPrice } from "@/lib/pricing";

const config = { markupPercent: 30, usdToBdt: 130 };

describe("sellingPrice", () => {
  it("adds 30%, rounds USD up to the cent and BDT up to the taka", () => {
    expect(sellingPrice(1175, config)).toEqual({ usd: 15.28, bdt: 1987 }); // 15.275 → 15.28; 1986.4 → 1987
    expect(sellingPrice(1000, config)).toEqual({ usd: 13, bdt: 1690 }); // exact values stay as they are
  });

  it("is not thrown off by floating-point dust", () => {
    // 1066 * 1.3 = 1385.8 → 1386 cents; 13.86 * 130 = 1801.8 → 1802
    expect(sellingPrice(1066, config)).toEqual({ usd: 13.86, bdt: 1802 });
    expect(sellingPrice(100, { markupPercent: 0, usdToBdt: 122.5 })).toEqual({ usd: 1, bdt: 123 });
  });
});

describe("buildCostTable", () => {
  it("maps every TLD of a product key to its one-year cost in cents", () => {
    const mapping = { hosting: ["x"], domorder: [{ domcno: ["com"] }, { thirdleveldotin: ["co.in", "net.in"] }, { dotnone: ["none"] }] };
    const costs = {
      domcno: { addnewdomain: { "1": "11.75" }, renewdomain: { "1": "11.75" }, addtransferdomain: { "1": "11.75" } },
      thirdleveldotin: { addnewdomain: { "1": "9.01" }, renewdomain: { "1": "9.56" } },
      businesshostinglinuxin: { plans: {} },
    };
    expect(buildCostTable(mapping, costs)).toEqual({
      com: { register: 1175, renew: 1175, transfer: 1175 },
      "co.in": { register: 901, renew: 956, transfer: undefined },
      "net.in": { register: 901, renew: 956, transfer: undefined },
    });
  });

  it("returns an empty table for unexpected shapes", () => {
    expect(buildCostTable(null, null)).toEqual({});
    expect(buildCostTable({ domorder: "x" }, {})).toEqual({});
  });
});

describe("quoteFor", () => {
  const cost = { register: 1000, renew: 2000 };
  it("picks register, renew or transfer from the status", () => {
    expect(quoteFor("available", cost, config)?.action).toBe("register");
    expect(quoteFor("regthroughus", cost, config)).toEqual({ action: "renew", usd: 26, bdt: 3380 });
    expect(quoteFor("regthroughothers", cost, config)).toBeUndefined(); // no transfer price
    expect(quoteFor("unknown", cost, config)).toBeUndefined();
    expect(quoteFor("available", undefined, config)).toBeUndefined();
  });
});
