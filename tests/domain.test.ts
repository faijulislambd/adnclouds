import { describe, expect, it } from "vitest";
import { normalizeDomain, splitNameAndTld } from "@/lib/domain";

const tlds = ["com", "com.bd", "bd", "net"];

describe("normalizeDomain", () => {
  it("strips scheme, www, path, case and whitespace", () => {
    expect(normalizeDomain("  https://www.Example.COM/ ")).toBe("example.com");
  });
  it("drops a trailing dot", () => {
    expect(normalizeDomain("example.com.")).toBe("example.com");
  });
});

describe("splitNameAndTld", () => {
  it("matches the longest known suffix", () => {
    expect(splitNameAndTld("foo.com.bd", tlds)).toEqual({ name: "foo", tld: "com.bd" });
  });
  it("returns the bare name when no TLD typed", () => {
    expect(splitNameAndTld("Foo", tlds)).toEqual({ name: "foo" });
  });
  it("keeps unknown suffix inside the name", () => {
    expect(splitNameAndTld("foo.museum", tlds)).toEqual({ name: "foo.museum" });
  });
});
