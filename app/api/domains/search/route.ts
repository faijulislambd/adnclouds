import { connection, type NextRequest } from "next/server";
import { availability, sellableTlds, UpstreamError } from "@/lib/domain-api";
import { BATCH, firstView, isPinned, parseSearch, type SearchError, type SearchResponse } from "@/lib/domain";

/**
 * GET /api/domains/search?q=mybrand.com           → the first view: the typed extension, then the top list
 * GET /api/domains/search?q=mybrand&tlds=a,b,...  → those extensions ("Show more"), at most 20
 * Calls our Reseller API on the server and returns only { query, sld, typedTld, results }.
 * .bd and .com.bd are never checked here: they are sold by phone and show no price or status.
 */
export async function GET(request: NextRequest) {
  await connection();
  const q = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 300);
  try {
    const sellable = new Set(await sellableTlds());
    const parsed = parseSearch(q, sellable);
    if ("error" in parsed) return Response.json({ error: parsed.error } satisfies SearchError, { status: 400 });
    const asked = request.nextUrl.searchParams.get("tlds");
    const tlds = asked
      ? [...new Set(asked.toLowerCase().split(","))].filter((t) => sellable.has(t) && !isPinned(t)).slice(0, BATCH)
      : firstView(parsed.typedTld, sellable);
    const results = await availability(parsed.sld, tlds);
    return Response.json({ query: q, sld: parsed.sld, typedTld: parsed.typedTld, results } satisfies SearchResponse, {
      headers: { "Cache-Control": "private, max-age=60" },
    });
  } catch (error) {
    const message = error instanceof UpstreamError ? error.message : "Domain search is unavailable right now.";
    if (!(error instanceof UpstreamError)) console.error("Domain search failed:", error instanceof Error ? error.message : error);
    return Response.json({ error: message } satisfies SearchError, { status: 502 });
  }
}
