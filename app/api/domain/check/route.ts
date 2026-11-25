import type { NextRequest } from "next/server";

/**
 * Domain availability — proxies WHMCS `DomainWhois`.
 *
 * Configure in .env.local (server-only, never exposed to the browser):
 *   WHMCS_API_URL=https://portal.adndiginet.com/includes/api.php
 *   WHMCS_API_IDENTIFIER=...
 *   WHMCS_API_SECRET=...
 *
 * Without these the route answers 503 `not_configured` and the UI shows its
 * service-error state. It never fabricates an availability result.
 */

const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const TLD = /^(?:\.[a-z]{2,63}){1,2}$/;

export type DomainCheckResponse =
  | { status: "available" | "unavailable"; domain: string }
  | { error: "invalid" | "not_configured" | "upstream"; message: string };

export async function GET(request: NextRequest) {
  const sld = (request.nextUrl.searchParams.get("sld") ?? "").trim().toLowerCase();
  const tld = (request.nextUrl.searchParams.get("tld") ?? "").trim().toLowerCase();

  if (!LABEL.test(sld) || !TLD.test(tld)) {
    return Response.json(
      { error: "invalid", message: "Use letters, numbers and hyphens only." } satisfies DomainCheckResponse,
      { status: 400 },
    );
  }

  const url = process.env.WHMCS_API_URL;
  const identifier = process.env.WHMCS_API_IDENTIFIER;
  const secret = process.env.WHMCS_API_SECRET;
  if (!url || !identifier || !secret) {
    return Response.json(
      { error: "not_configured", message: "Domain search is not connected yet." } satisfies DomainCheckResponse,
      { status: 503 },
    );
  }

  const domain = `${sld}${tld}`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ action: "DomainWhois", identifier, secret, domain, responsetype: "json" }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const data = (await res.json()) as { result?: string; status?: string; message?: string };
    if (data.result !== "success" || (data.status !== "available" && data.status !== "unavailable")) {
      throw new Error(data.message ?? "Unexpected WHMCS response");
    }
    return Response.json({ status: data.status, domain } satisfies DomainCheckResponse);
  } catch {
    return Response.json(
      { error: "upstream", message: "Availability check failed." } satisfies DomainCheckResponse,
      { status: 502 },
    );
  }
}
