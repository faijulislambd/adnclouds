import { vi } from "vitest";

export const TEST_ENV = {
  RESELLER_AUTH_USERID: "111",
  RESELLER_API_KEY: "key",
  RESELLER_BASE_URL: "https://httpapi.test/api",
  RESELLER_DOMAINCHECK_URL: "https://domaincheck.test/api",
  WHMCS_URL: "https://whmcs.test/includes/api.php",
  WHMCS_IDENTIFIER: "ident",
  WHMCS_SECRET: "secret",
  MONGODB_URI: "mongodb://localhost/test",
};

export function stubTestEnv() {
  for (const [k, v] of Object.entries(TEST_ENV)) vi.stubEnv(k, v);
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
