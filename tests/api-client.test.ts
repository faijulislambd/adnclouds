import { afterEach, describe, expect, it, vi } from "vitest";
import { getJson } from "@/lib/api-client";

afterEach(() => vi.unstubAllGlobals());

describe("getJson", () => {
  it("rethrows an abort that happens while reading the body", async () => {
    const res = new Response("{}", { status: 200 });
    vi.spyOn(res, "json").mockRejectedValue(new DOMException("aborted", "AbortError"));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(res));
    await expect(getJson("/x")).rejects.toMatchObject({ name: "AbortError" });
  });

  it("fails on a 200 response that is not JSON", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>oops</html>", { status: 200 })));
    await expect(getJson("/x")).rejects.toThrow(/unexpected response/i);
  });
});
