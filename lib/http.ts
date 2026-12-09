import "server-only";

export type UpstreamSystem = "reseller" | "whmcs";

const LABEL: Record<UpstreamSystem, string> = { reseller: "Reseller", whmcs: "WHMCS" };

export class UpstreamError extends Error {
  constructor(
    public readonly system: UpstreamSystem,
    message: string,
    public readonly status?: number,
  ) {
    super(`${LABEL[system]}: ${redact(message)}`);
    this.name = "UpstreamError";
  }
}

export type RetryOptions = { attempts?: number; timeoutMs?: number; baseDelayMs?: number };

/** Masks credentials that may appear in URLs or upstream bodies. */
export function redact(text: string): string {
  return text.replace(/(api-key|auth-userid|secret|identifier|accesskey)=[^&\s"']*/gi, "$1=***");
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const isRetryableStatus = (s: number) => s === 429 || s >= 500;

/** A JSON error body ({"message": "..."}) becomes just its message; anything else is kept as-is. */
function errorText(body: string): string {
  try {
    const message = (JSON.parse(body) as { message?: unknown })?.message;
    if (typeof message === "string" && message) return message;
  } catch {
    // not JSON
  }
  return body;
}

/**
 * fetch with a per-attempt timeout and exponential backoff.
 * Retries network errors, timeouts, 429 and 5xx; never 4xx.
 */
export async function fetchWithRetry(
  system: UpstreamSystem,
  url: string,
  init: RequestInit = {},
  { attempts = 3, timeoutMs = 15_000, baseDelayMs = 500 }: RetryOptions = {},
): Promise<Response> {
  let lastError: UpstreamError | undefined;

  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt > 0) await sleep(baseDelayMs * 2 ** (attempt - 1));

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...init, signal: controller.signal, cache: "no-store" });
      if (res.ok) return res;
      const body = (await res.text().catch(() => "")).slice(0, 200);
      lastError = new UpstreamError(system, `HTTP ${res.status}${body ? ` — ${errorText(body)}` : ""}`, res.status);
      if (!isRetryableStatus(res.status)) throw lastError;
    } catch (err) {
      if (err instanceof UpstreamError && err.status && !isRetryableStatus(err.status)) throw err;
      if (!(err instanceof UpstreamError)) {
        lastError = controller.signal.aborted
          ? new UpstreamError(system, `request timed out after ${timeoutMs}ms`)
          : new UpstreamError(system, `network error — ${(err as Error)?.message ?? String(err)}`);
      }
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError ?? new UpstreamError(system, "request failed");
}
