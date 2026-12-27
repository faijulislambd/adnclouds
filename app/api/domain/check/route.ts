import { parseDomain, type DomainCheckResponse } from "@/lib/domain";

/**
 * Domain availability via WHMCS `DomainWhois`. Server-only env vars:
 *   WHMCS_API_URL=https://portal.adndiginet.com/includes/api.php
 *   WHMCS_IDENTIFIER=...
 *   WHMCS_SECRET=...
 * Without them the route answers `unconfigured`. It never invents an availability result.
 */
const reply = (body: DomainCheckResponse, status = 200) => Response.json(body, { status });

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { domain?: unknown } | null;
  const parsed = parseDomain(typeof body?.domain === "string" ? body.domain.slice(0, 300) : "", ".com");
  if ("error" in parsed) return reply({ status: "invalid", message: parsed.error }, 400);
  const { domain } = parsed;

  const { WHMCS_API_URL: url, WHMCS_IDENTIFIER: identifier, WHMCS_SECRET: secret } = process.env;
  if (!url || !identifier || !secret) return reply({ status: "unconfigured", domain });

  try {
    const res = await fetch(url, {
      method: "POST",
      body: new URLSearchParams({ action: "DomainWhois", identifier, secret, domain, responsetype: "json" }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    const data = (await res.json()) as { result?: string; status?: string };
    if (data.result === "success" && (data.status === "available" || data.status === "unavailable")) {
      return reply({ status: data.status, domain });
    }
    console.error("WHMCS DomainWhois returned an unexpected result:", data.result, data.status);
  } catch (error) {
    console.error("WHMCS DomainWhois request failed:", error instanceof Error ? error.name : "unknown");
  }
  return reply({ status: "error", message: "We couldn't check availability right now." }, 502);
}
