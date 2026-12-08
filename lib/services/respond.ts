import "server-only";
import { UpstreamError } from "@/lib/http";
import { ValidationError } from "@/lib/services/errors";

/** Maps errors to JSON responses without leaking configuration. */
export function errorResponse(err: unknown): Response {
  if (err instanceof ValidationError) return Response.json({ error: err.message }, { status: 400 });
  if (err instanceof UpstreamError) return Response.json({ error: err.message }, { status: 502 });
  const message = err instanceof Error ? err.message : String(err);
  // Log a string: handing Error objects to Next's dev logger can itself throw
  // when it tries to render a code frame (seen with the WASM compiler).
  console.error(`[api] unexpected error: ${err instanceof Error ? (err.stack ?? err.message) : String(err)}`);
  const safe = message.startsWith("Missing environment variable") ? message : "Unexpected server error. Check the server logs.";
  return Response.json({ error: safe }, { status: 500 });
}
