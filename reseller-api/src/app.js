import { timingSafeEqual, createHash } from "node:crypto";
import express from "express";
import { parseDateRange } from "./dates.js";
import { priceSheet, quoteFor } from "./pricing.js";
import { UpstreamError } from "./reseller.js";

/** Bad input from the client → HTTP 400. */
class BadRequest extends Error {
  status = 400;
}

const NAME = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const TLD = /^[a-z0-9-]+(\.[a-z0-9-]+)*$|^xn--[a-z0-9-]+$/;
const DOMAIN = /^(?=.{3,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}$/;
const DIGITS = /^\d+$/;
const MAX_TLDS = 500;

const digest = (s) => createHash("sha256").update(String(s)).digest();

/** "com, .net" or ?tlds=com&tlds=net → ["com", "net"]. */
function listParam(value) {
  const parts = (Array.isArray(value) ? value : [value ?? ""]).flatMap((v) => String(v).split(","));
  return [...new Set(parts.map((t) => t.trim().toLowerCase().replace(/^\./, "")).filter(Boolean))];
}

function intParam(value, fallback, { min, max, name }) {
  if (value === undefined || value === "") return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) throw new BadRequest(`${name} must be a whole number from ${min} to ${max}`);
  return n;
}

function range(query) {
  try {
    return parseDateRange(query);
  } catch (err) {
    throw new BadRequest(err.message);
  }
}

function domainParam(value) {
  const d = String(value ?? "").trim().toLowerCase().replace(/\.$/, "");
  if (!DOMAIN.test(d)) throw new BadRequest("Give a full domain name, e.g. example.com");
  return d;
}

function idParam(value, name) {
  if (!DIGITS.test(String(value ?? ""))) throw new BadRequest(`${name} must be numeric`);
  return String(value);
}

/**
 * Builds the Express app. `reseller` is the client from createResellerClient (injected for tests).
 * All /v1 routes are read-only and require the X-API-Key header.
 */
export function createApp({ config, reseller, logger = console }) {
  const app = express();
  app.disable("x-powered-by");
  app.set("query parser", "extended");
  app.set("json spaces", 2);

  app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    res.set("X-Content-Type-Options", "nosniff");
    const origin = req.get("origin");
    const anyOrigin = config.corsOrigins.includes("*");
    if (origin && (anyOrigin || config.corsOrigins.includes(origin))) {
      res.set("Access-Control-Allow-Origin", anyOrigin ? "*" : origin);
      res.set("Vary", "Origin");
      res.set("Access-Control-Allow-Headers", "X-API-Key, Content-Type");
      res.set("Access-Control-Allow-Methods", "GET, OPTIONS");
      if (req.method === "OPTIONS") return res.sendStatus(204);
    }
    next();
  });

  app.get("/health", (_req, res) => res.json({ ok: true }));

  const expected = config.accessKey ? digest(config.accessKey) : undefined;
  const v1 = express.Router();
  v1.use((req, res, next) => {
    if (!expected) return next(); // no API_ACCESS_KEY set: open access
    const fromQuery = config.allowKeyInQuery && typeof req.query.key === "string" ? req.query.key : "";
    const given = req.get("x-api-key") || fromQuery;
    // Compare digests so the check takes the same time whatever the key's length.
    if (given && timingSafeEqual(digest(given), expected)) return next();
    res.status(401).json({
      error: config.allowKeyInQuery
        ? "Missing or invalid API key. Send the X-API-Key header or add ?key=… to the URL."
        : "Missing or invalid X-API-Key header. (Browsers can't send headers: use Postman/curl, or set ALLOW_KEY_IN_QUERY=true for local testing.)",
    });
  });

  const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

  // Availability for one name across TLDs, with selling prices.
  v1.get(
    "/availability",
    wrap(async (req, res) => {
      const name = String(req.query.name ?? "").trim().toLowerCase();
      if (!NAME.test(name)) throw new BadRequest("name must be letters, numbers and hyphens only, e.g. adndiginet (no TLD)");
      const requested = listParam(req.query.tlds);
      // No tlds (or tlds=all): check every TLD the reseller account supports.
      const checkAll = !requested.length || (requested.length === 1 && requested[0] === "all");
      let tlds;
      if (checkAll) {
        tlds = (await reseller.supportedTlds()).map((t) => t.tld);
      } else {
        if (requested.length > MAX_TLDS) throw new BadRequest(`At most ${MAX_TLDS} TLDs per request (leave tlds out to check all)`);
        const bad = requested.filter((t) => !TLD.test(t));
        if (bad.length) throw new BadRequest(`Invalid TLD(s): ${bad.join(", ")}`);
        tlds = requested;
      }
      const withPrices = req.query.prices !== "false";

      const warnings = [];
      const [results, costs] = await Promise.all([
        reseller.availability(name, tlds),
        withPrices
          ? reseller.costTable().catch((err) => {
              warnings.push(`Prices unavailable: ${err.message}`);
              return undefined;
            })
          : undefined,
      ]);
      res.json({
        name,
        count: results.length,
        results: results.map((r) => {
          const price = costs ? quoteFor(r.status, costs[r.tld], config.pricing) : undefined;
          return price ? { ...r, price } : r;
        }),
        warnings,
      });
    }),
  );

  // Every TLD this reseller account supports.
  v1.get(
    "/tlds",
    wrap(async (req, res) => {
      const list = await reseller.supportedTlds();
      const withPrices = req.query.prices === "true";
      const costs = withPrices ? await reseller.costTable() : undefined;
      const q = String(req.query.search ?? "").trim().toLowerCase().replace(/^\./, "");
      const tlds = list
        .filter((t) => !q || t.tld.includes(q))
        .map((t) => (costs?.[t.tld] ? { ...t, prices: priceSheet(costs[t.tld], config.pricing).selling } : t));
      res.json({ count: tlds.length, tlds });
    }),
  );

  // Price list: one-year cost and selling price per TLD.
  v1.get(
    "/prices",
    wrap(async (req, res) => {
      const costs = await reseller.costTable();
      const wanted = listParam(req.query.tlds);
      const tlds = wanted.length ? wanted : Object.keys(costs).sort();
      const prices = {};
      const missing = [];
      for (const tld of tlds) {
        if (costs[tld]) prices[tld] = priceSheet(costs[tld], config.pricing);
        else missing.push(tld);
      }
      res.json({ currency: "USD", ...config.pricing, count: Object.keys(prices).length, prices, missing });
    }),
  );

  // Domain orders, filtered and paged.
  v1.get(
    "/domains",
    wrap(async (req, res) => {
      const q = req.query;
      const result = await reseller.searchDomains({
        page: intParam(q.page, 1, { min: 1, max: 100000, name: "page" }),
        limit: intParam(q.limit, 100, { min: 10, max: 500, name: "limit" }),
        status: q.status ? String(q.status) : undefined,
        customerId: q.customerId ? idParam(q.customerId, "customerId") : undefined,
        name: q.name ? String(q.name).trim().toLowerCase() : undefined,
        expiry: range({ month: q.expiryMonth, from: q.expiryFrom, to: q.expiryTo }),
        creation: range({ from: q.createdFrom, to: q.createdTo }),
      });
      res.json(result);
    }),
  );

  // Every domain expiring in a month or date range (all pages), soonest first.
  v1.get(
    "/domains/expiring",
    wrap(async (req, res) => {
      const expiry = range({ month: req.query.month, from: req.query.from, to: req.query.to });
      if (!expiry) throw new BadRequest("Give month=YYYY-MM or from=YYYY-MM-DD&to=YYYY-MM-DD");
      const status = req.query.status ? String(req.query.status) : undefined;
      const domains = (await reseller.searchAllDomains({ expiry, status })).sort((a, b) =>
        String(a.expiresAt).localeCompare(String(b.expiresAt)),
      );
      res.json({
        from: new Date(expiry.start * 1000).toISOString(),
        to: new Date(expiry.end * 1000).toISOString(),
        count: domains.length,
        domains,
      });
    }),
  );

  // One domain: summary from the order list + full order details.
  v1.get(
    "/domains/:domain",
    wrap(async (req, res) => {
      const domain = domainParam(req.params.domain);
      const details = await reseller.domainByName(domain);
      res.json({ domain, details });
    }),
  );

  v1.get(
    "/orders/:orderId",
    wrap(async (req, res) => {
      res.json(await reseller.orderDetails(idParam(req.params.orderId, "orderId")));
    }),
  );

  v1.get(
    "/customers",
    wrap(async (req, res) => {
      const q = req.query;
      res.json(
        await reseller.searchCustomers({
          page: intParam(q.page, 1, { min: 1, max: 100000, name: "page" }),
          limit: intParam(q.limit, 100, { min: 10, max: 500, name: "limit" }),
          name: q.name ? String(q.name) : undefined,
          email: q.email ? String(q.email) : undefined,
          company: q.company ? String(q.company) : undefined,
          status: q.status ? String(q.status) : undefined,
        }),
      );
    }),
  );

  v1.get(
    "/customers/:customerId",
    wrap(async (req, res) => {
      res.json(await reseller.customerDetails(idParam(req.params.customerId, "customerId")));
    }),
  );

  v1.get(
    "/balance",
    wrap(async (_req, res) => {
      res.json(await reseller.balance());
    }),
  );

  app.use("/v1", v1);

  app.use((_req, res) => res.status(404).json({ error: "Not found. See README.md for the routes." }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, _next) => {
    if (err instanceof BadRequest) return res.status(400).json({ error: err.message });
    if (err instanceof UpstreamError) {
      if (err.notFound) return res.status(404).json({ error: err.message });
      logger.error(`[${req.method} ${req.path}] ${err.message}`);
      return res.status(err.status).json({ error: err.message });
    }
    logger.error(`[${req.method} ${req.path}] ${err?.stack ?? err}`);
    res.status(500).json({ error: "Unexpected server error." });
  });

  return app;
}
