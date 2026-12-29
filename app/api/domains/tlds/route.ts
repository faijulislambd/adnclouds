import { connection } from "next/server";
import { sellableTlds } from "@/lib/domain-api";

/** GET /api/domains/tlds → { tlds: ["ac", "academy", ...] }: the extensions we sell, names only. Kept for a day. */
export async function GET() {
  await connection();
  try {
    return Response.json({ tlds: await sellableTlds() }, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
  } catch {
    return Response.json({ error: "We couldn't load the list of extensions." }, { status: 502 });
  }
}
