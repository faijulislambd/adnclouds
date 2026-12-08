import { describe, expect, it } from "vitest";
import { rowBadges } from "@/lib/status";
import type { DomainRow } from "@/lib/types";

const base: DomainRow = { domain: "x.com", inReseller: true, inWhmcs: true, externalRegistrar: false };

describe("rowBadges", () => {
  it("shows the WHMCS status when both systems match", () => {
    expect(rowBadges({ ...base, whmcsStatus: "Active" })).toEqual([{ kind: "whmcsStatus", label: "Active" }]);
  });
  it("flags a domain missing from WHMCS", () => {
    expect(rowBadges({ ...base, inWhmcs: false })).toEqual([{ kind: "notInWhmcs", label: "Not found in WHMCS" }]);
  });
  it("flags a domain missing from the reseller", () => {
    expect(rowBadges({ ...base, inReseller: false, whmcsStatus: "Active" })).toEqual([
      { kind: "notInReseller", label: "Not found in Reseller" },
      { kind: "whmcsStatus", label: "Active" },
    ]);
  });
  it("uses External registrar instead of Not found in Reseller", () => {
    expect(rowBadges({ ...base, inReseller: false, externalRegistrar: true })[0]).toEqual({
      kind: "externalRegistrar",
      label: "External registrar",
    });
  });
});
