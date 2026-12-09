import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { json, stubTestEnv } from "./helpers";
import { getAllDomains, getClientDetails, getAllProducts } from "@/lib/whmcs";

beforeEach(stubTestEnv);
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const domain = (id: number) => ({
  id,
  userid: 7,
  domainname: `D${id}.com`,
  nextduedate: "2026-12-15",
  expirydate: "2026-12-20",
  status: "Active",
  registrar: "resellerclub",
});

function bodyOf(call: unknown[]): URLSearchParams {
  return new URLSearchParams(String((call[1] as RequestInit).body));
}

describe("whmcs requests", () => {
  it("POSTs form-encoded credentials without cookies", async () => {
    const f = vi.fn().mockResolvedValue(
      json({ result: "success", totalresults: 1, domains: { domain: [domain(1)] } }),
    );
    vi.stubGlobal("fetch", f);
    await getAllDomains();
    const [url, init] = f.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://whmcs.test/includes/api.php");
    expect(init.method).toBe("POST");
    expect(init.credentials).toBe("omit");
    const headers = new Headers(init.headers);
    expect(headers.get("content-type")).toBe("application/x-www-form-urlencoded");
    expect(headers.has("cookie")).toBe(false);
    const body = bodyOf(f.mock.calls[0]);
    expect(body.get("identifier")).toBe("ident");
    expect(body.get("secret")).toBe("secret");
    expect(body.get("action")).toBe("GetClientsDomains");
    expect(body.get("responsetype")).toBe("json");
    expect(body.get("limitstart")).toBe("0");
    expect(body.get("limitnum")).toBe("250");
  });

  it("pages through totalresults", async () => {
    const f = vi.fn(async (_url: string, init: RequestInit) => {
      const start = Number(new URLSearchParams(String(init.body)).get("limitstart"));
      const items = Array.from({ length: Math.min(250, 600 - start) }, (_, i) => domain(start + i));
      return json({ result: "success", totalresults: 600, domains: { domain: items } });
    });
    vi.stubGlobal("fetch", f);
    const all = await getAllDomains();
    expect(all).toHaveLength(600);
    expect(f.mock.calls.map((c) => bodyOf(c).get("limitstart")).sort()).toEqual(["0", "250", "500"]);
    expect(all[0]).toEqual({
      id: 0,
      clientId: 7,
      domain: "d0.com",
      nextDueDate: "2026-12-14T18:00:00.000Z",
      expiryDate: "2026-12-19T18:00:00.000Z",
      status: "Active",
      registrar: "resellerclub",
    });
  });

  it("treats an empty list as []", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({ result: "success", totalresults: 0, products: "" })));
    expect(await getAllProducts()).toEqual([]);
  });

  it("surfaces WHMCS error messages", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({ result: "error", message: "Authentication Failed" })));
    await expect(getAllDomains()).rejects.toThrow("WHMCS: Authentication Failed");
  });

  it("maps client details", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        json({
          result: "success",
          client: { id: 7, firstname: "Rahim", lastname: "Uddin", companyname: "Uddin Traders", email: "r@x.bd", phonenumber: "+880.1711" },
        }),
      ),
    );
    expect(await getClientDetails(7)).toEqual({ id: 7, name: "Rahim Uddin", company: "Uddin Traders", phone: "+880.1711", email: "r@x.bd" });
  });
});

describe("invoices", () => {
  it("reads invoice lists and falls back to the id when there is no invoice number", async () => {
    const { getClientInvoices, getInvoiceItems } = await import("@/lib/whmcs");
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        const action = new URLSearchParams(String(init.body)).get("action");
        return action === "GetInvoices"
          ? json({ result: "success", invoices: { invoice: [{ id: "12", invoicenum: "", status: "Unpaid", duedate: "2026-12-15" }, { id: "13", invoicenum: "ADN-13", status: "Paid", duedate: "0000-00-00" }] } })
          : json({ result: "success", items: { item: [{ type: "Domain", relid: "5", description: "Renewal" }] } });
      }),
    );
    expect(await getClientInvoices(7)).toEqual([
      { id: 12, number: "12", status: "Unpaid", dueDate: expect.any(String) },
      { id: 13, number: "ADN-13", status: "Paid", dueDate: undefined },
    ]);
    expect(await getInvoiceItems(12)).toEqual([{ type: "Domain", relId: 5, description: "Renewal" }]);
  });
});
