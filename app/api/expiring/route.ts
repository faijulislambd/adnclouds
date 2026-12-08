import type { NextRequest } from "next/server";
import { getExpiring } from "@/lib/services";
import { parseRange } from "@/lib/services/expiring";
import { errorResponse } from "@/lib/services/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  try {
    const { start, end } = parseRange(params.get("start"), params.get("end"));
    return Response.json(await getExpiring(start, end));
  } catch (err) {
    return errorResponse(err);
  }
}
