import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("getEnv", () => {
  it("lists every missing key", async () => {
    for (const k of ["RESELLER_AUTH_USERID", "RESELLER_API_KEY", "WHMCS_IDENTIFIER", "WHMCS_SECRET", "MONGODB_URI"]) {
      vi.stubEnv(k, "");
    }
    const { getEnv } = await import("@/lib/env");
    expect(() => getEnv()).toThrow(
      /RESELLER_AUTH_USERID.*RESELLER_API_KEY.*WHMCS_IDENTIFIER.*WHMCS_SECRET.*MONGODB_URI/,
    );
  });

  it("applies URL defaults", async () => {
    vi.stubEnv("RESELLER_AUTH_USERID", "1");
    vi.stubEnv("RESELLER_API_KEY", "k");
    vi.stubEnv("WHMCS_IDENTIFIER", "i");
    vi.stubEnv("WHMCS_SECRET", "s");
    vi.stubEnv("MONGODB_URI", "mongodb://x");
    vi.stubEnv("RESELLER_BASE_URL", "");
    const { getEnv } = await import("@/lib/env");
    expect(getEnv().RESELLER_BASE_URL).toBe("https://httpapi.com/api");
  });
});

describe("getEnv URL validation", () => {
  it("rejects a base URL without a scheme", async () => {
    for (const [k, v] of Object.entries({ RESELLER_AUTH_USERID: "1", RESELLER_API_KEY: "k", WHMCS_IDENTIFIER: "i", WHMCS_SECRET: "s", MONGODB_URI: "mongodb://x" })) vi.stubEnv(k, v);
    vi.stubEnv("RESELLER_BASE_URL", "httpapi.com/api");
    const { getEnv } = await import("@/lib/env");
    expect(() => getEnv()).toThrow(/RESELLER_BASE_URL/);
  });
});
