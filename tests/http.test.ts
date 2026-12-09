import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchWithRetry, UpstreamError } from "@/lib/http";

const ok = () => new Response("{}", { status: 200 });

afterEach(() => vi.unstubAllGlobals());

describe("fetchWithRetry", () => {
  it("retries 503 then succeeds", async () => {
    const f = vi.fn().mockResolvedValueOnce(new Response("", { status: 503 })).mockResolvedValueOnce(ok());
    vi.stubGlobal("fetch", f);
    const res = await fetchWithRetry("reseller", "https://x.test", {}, { baseDelayMs: 0 });
    expect(res.status).toBe(200);
    expect(f).toHaveBeenCalledTimes(2);
  });

  it("does not retry 400", async () => {
    const f = vi.fn().mockResolvedValue(new Response("bad", { status: 400 }));
    vi.stubGlobal("fetch", f);
    const err = await fetchWithRetry("reseller", "https://x.test", {}, { baseDelayMs: 0 }).catch((e) => e);
    expect(err).toBeInstanceOf(UpstreamError);
    expect(err.status).toBe(400);
    expect(err.message).toMatch(/reseller/i);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("gives up after 3 attempts on network error", async () => {
    const f = vi.fn().mockRejectedValue(new TypeError("fetch failed"));
    vi.stubGlobal("fetch", f);
    await expect(fetchWithRetry("whmcs", "https://x.test", {}, { baseDelayMs: 0 })).rejects.toBeInstanceOf(UpstreamError);
    expect(f).toHaveBeenCalledTimes(3);
  });

  it("aborts after timeoutMs", async () => {
    const f = vi.fn((_url: string, init: RequestInit) =>
      new Promise<Response>((_, reject) => {
        init.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
      }),
    );
    vi.stubGlobal("fetch", f);
    await expect(
      fetchWithRetry("whmcs", "https://x.test", {}, { attempts: 1, timeoutMs: 10, baseDelayMs: 0 }),
    ).rejects.toThrow(/timed out/);
  });
});

describe("secret redaction", () => {
  it("never echoes the api-key from a failing URL", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to parse URL from x?auth-userid=1&api-key=SECRET123")));
    const err = await fetchWithRetry("reseller", "x?auth-userid=1&api-key=SECRET123", {}, { attempts: 1, baseDelayMs: 0 }).catch((e) => e);
    expect(err.message).not.toContain("SECRET123");
  });
});

describe("fetchWithRetry error bodies", () => {
  it("shows only the message of a JSON error body", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ result: "error", message: "Invalid Permissions" }), { status: 403 })));
    await expect(fetchWithRetry("whmcs", "https://x.test", {}, { attempts: 1 })).rejects.toThrow("WHMCS: HTTP 403 — Invalid Permissions");
  });
});
