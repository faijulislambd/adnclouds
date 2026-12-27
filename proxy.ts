import { NextResponse, type NextRequest } from "next/server";
import { versionHref, type Version } from "@/lib/version";

/** Short links: `/?v=2` → `/v2`, `/hosting?v=3` → `/v3/hosting`. The matcher only lets those through. */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const version = `v${url.searchParams.get("v")}` as Version;
  url.pathname = versionHref(version, url.pathname as `/${string}`);
  url.searchParams.delete("v");
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    { source: "/", has: [{ type: "query", key: "v", value: "[123]" }] },
    { source: "/(hosting|vps|domains|ssl|pricing|support)", has: [{ type: "query", key: "v", value: "[123]" }] },
  ],
};
