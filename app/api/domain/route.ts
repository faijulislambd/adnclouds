import type { NextRequest } from "next/server";
import { lookupDomain } from "@/lib/services";
import { errorResponse } from "@/lib/services/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    return Response.json(await lookupDomain(request.nextUrl.searchParams.get("q") ?? ""));
  } catch (err) {
    return errorResponse(err);
  }
}
