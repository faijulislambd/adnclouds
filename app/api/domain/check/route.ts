import { parseDomain, type DomainBatchResponse, type DomainCheckResponse } from "@/lib/domain";
import { checkDomain } from "@/lib/domain-check";

/**
 * Domain availability: WHMCS `DomainWhois`, then the registry's RDAP service, then "check in the portal".
 * POST { domain } → one answer. POST { domains: [...] } → { results } for up to 6 names at once.
 * It never invents an availability result. See lib/domain-check.ts for the env vars.
 * Add rate limiting (for example at the host's edge) before connecting WHMCS in production.
 */
const MAX = 6;

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { domain?: unknown; domains?: unknown } | null;

  if (Array.isArray(body?.domains)) {
    const names = [...new Set(body.domains.filter((d): d is string => typeof d === "string").slice(0, MAX))];
    const parsed = names.map((d) => parseDomain(d.slice(0, 300), ".com"));
    const bad = parsed.find((p) => "error" in p);
    if (!names.length || bad) return Response.json({ status: "invalid", message: bad && "error" in bad ? bad.error : "Enter a domain name to search." } satisfies DomainBatchResponse, { status: 400 });
    const results = await Promise.all(parsed.map((p) => checkDomain((p as { domain: string }).domain)));
    return Response.json({ results } satisfies DomainBatchResponse);
  }

  const parsed = parseDomain(typeof body?.domain === "string" ? body.domain.slice(0, 300) : "", ".com");
  if ("error" in parsed) return Response.json({ status: "invalid", message: parsed.error } satisfies DomainCheckResponse, { status: 400 });
  const { domain, status, source } = await checkDomain(parsed.domain);
  return Response.json({ domain, status, source } satisfies DomainCheckResponse);
}
