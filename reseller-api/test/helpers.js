import { createApp } from "../src/app.js";
import { readConfig } from "../src/config.js";
import { createResellerClient } from "../src/reseller.js";

export const ACCESS_KEY = "test-access-key-0123456789";

export const config = readConfig({
  RESELLER_AUTH_USERID: "111",
  RESELLER_API_KEY: "secret-key",
  API_ACCESS_KEY: ACCESS_KEY,
  RESELLER_BASE_URL: "https://httpapi.test/api",
  RESELLER_DOMAINCHECK_URL: "https://domaincheck.test/api",
});

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

/**
 * Starts the app on a free port with a fake reseller API.
 * `routes` maps a reseller path (e.g. "/domains/search.json") to (URL) => Response.
 */
export async function startApp(routes, { logger = { error() {} }, configOverrides = {} } = {}) {
  const calls = [];
  const fetchImpl = async (url) => {
    const u = new URL(url);
    calls.push(u);
    const path = u.pathname.replace(/^\/api/, "");
    const handler = routes[path];
    return handler ? handler(u) : json({ status: "ERROR", message: `no fake for ${path}` }, 500);
  };
  const reseller = createResellerClient(config, { fetchImpl, attempts: 2, baseDelayMs: 0 });
  const app = createApp({ config: { ...config, ...configOverrides }, reseller, logger });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = async (path, { key = ACCESS_KEY } = {}) => {
    const res = await fetch(base + path, { headers: key ? { "x-api-key": key } : {} });
    return { status: res.status, body: await res.json() };
  };
  return { base, request, calls, close: () => new Promise((r) => server.close(r)) };
}
