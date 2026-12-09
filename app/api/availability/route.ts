import type { NextRequest } from "next/server";
import { checkDomainAvailability } from "@/lib/services";
import { errorResponse } from "@/lib/services/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  try {
    return Response.json(await checkDomainAvailability(params.get("name") ?? "", params.getAll("tlds")));
  } catch (err) {
    return errorResponse(err);
  }
}
