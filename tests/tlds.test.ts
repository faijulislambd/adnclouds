import { describe, expect, it } from "vitest";
import { DEFAULT_TLDS, SUPPORTED_TLDS } from "@/lib/tlds";

describe("TLD list", () => {
  it("defaults to the requested nine", () => {
    expect(DEFAULT_TLDS).toEqual(["com", "net", "info", "biz", "co", "org", "us", "name", "in"]);
  });
  it("contains every default, no .bd TLDs, no wildcard entries, no duplicates", () => {
    for (const t of DEFAULT_TLDS) expect(SUPPORTED_TLDS).toContain(t);
    expect(SUPPORTED_TLDS.some((t) => t === "bd" || t.endsWith(".bd"))).toBe(false);
    expect(SUPPORTED_TLDS.some((t) => t.includes("*"))).toBe(false);
    expect(new Set(SUPPORTED_TLDS).size).toBe(SUPPORTED_TLDS.length);
  });
  it("includes entries from the extended list", () => {
    for (const t of ["co.in", "com.cn", "co.uk", "xyz", "io", "med.ec", "online", "shop"]) expect(SUPPORTED_TLDS).toContain(t);
  });
});
