import { cacheLife } from "next/cache";
import type { DomainResult, TldPricing } from "./domain";
import { taka } from "./plan-diff";

/**
 * Server-side domain checks: WHMCS first, then the registry's own RDAP service, then "check in the portal".
 * Server-only env vars:
 *   WHMCS_API_URL=https://portal.adndiginet.com/includes/api.php
 *   WHMCS_IDENTIFIER=...
 *   WHMCS_SECRET=...
 * Nothing here ever invents an answer: without one, the status is "unknown".
 */

const whmcs = () => {
  const { WHMCS_API_URL: url, WHMCS_IDENTIFIER: identifier, WHMCS_SECRET: secret } = process.env;
  return url && identifier && secret ? { url, identifier, secret } : null;
};

async function whmcsWhois(domain: string): Promise<DomainResult | null> {
  const api = whmcs();
  if (!api) return null;
  try {
    const res = await fetch(api.url, {
      method: "POST",
      body: new URLSearchParams({ action: "DomainWhois", identifier: api.identifier, secret: api.secret, domain, responsetype: "json" }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const data = (await res.json()) as { result?: string; status?: string };
    if (data.result === "success" && (data.status === "available" || data.status === "unavailable")) return { domain, status: data.status, source: "whmcs" };
    console.error("WHMCS DomainWhois returned an unexpected result:", data.result, data.status);
  } catch (error) {
    console.error("WHMCS DomainWhois request failed:", error instanceof Error ? error.name : "unknown");
  }
  return null;
}

/** IANA's list of RDAP servers per extension. It changes rarely. */
async function rdapServers(): Promise<Record<string, string>> {
  "use cache";
  cacheLife("days");
  try {
    const res = await fetch("https://data.iana.org/rdap/dns.json", { signal: AbortSignal.timeout(8_000) });
    const data = (await res.json()) as { services: [string[], string[]][] };
    const map: Record<string, string> = {};
    for (const [tlds, urls] of data.services) for (const t of tlds) map[t.toLowerCase()] = urls.find((u) => u.startsWith("https://")) ?? urls[0];
    return map;
  } catch {
    return {};
  }
}

/** A registry answer: 404 means it has no record (looks free), 200 means the name is registered. */
async function rdap(domain: string): Promise<DomainResult | null> {
  const tld = domain.slice(domain.lastIndexOf(".") + 1);
  const base = (await rdapServers())[tld];
  if (!base) return null;
  try {
    const res = await fetch(`${base.replace(/\/?$/, "/")}domain/${encodeURIComponent(domain)}`, {
      headers: { Accept: "application/rdap+json" },
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(6_000),
    });
    if (res.status === 404) return { domain, status: "likely", source: "rdap" };
    if (res.ok) return { domain, status: "unavailable", source: "rdap" };
  } catch {
    // Registry slow or unreachable: no answer.
  }
  return null;
}

export async function checkDomain(domain: string): Promise<DomainResult> {
  return (await whmcsWhois(domain)) ?? (await rdap(domain)) ?? { domain, status: "unknown", source: "none" };
}

/** Registration prices for one year, from WHMCS. Without WHMCS there are no prices, and none are shown. */
export async function tldPricing(): Promise<TldPricing> {
  "use cache";
  cacheLife("hours");
  const api = whmcs();
  if (!api) return { status: "unconfigured", prices: {} };
  try {
    const res = await fetch(api.url, {
      method: "POST",
      // currencyid 2 is Taka, as in the portal's own links.
      body: new URLSearchParams({ action: "GetTLDPricing", identifier: api.identifier, secret: api.secret, currencyid: "2", responsetype: "json" }),
      signal: AbortSignal.timeout(10_000),
    });
    const data = (await res.json()) as { result?: string; pricing?: Record<string, { register?: Record<string, string> }> };
    if (data.result !== "success" || !data.pricing) return { status: "error", prices: {} };
    const prices: Record<string, string> = {};
    for (const [ext, p] of Object.entries(data.pricing)) {
      const year = Number(p.register?.["1"]);
      if (year > 0) prices[`.${ext}`] = taka(year);
    }
    return { status: "ok", prices };
  } catch {
    return { status: "error", prices: {} };
  }
}
