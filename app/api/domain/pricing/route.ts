import { tldPricing } from "@/lib/domain-check";

/** One-year registration prices per extension from WHMCS `GetTLDPricing`, refreshed hourly. Empty without WHMCS. */
export async function GET() {
  return Response.json(await tldPricing());
}
