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

import { DEFAULT_WHMCS_STATUSES, hostingState } from "@/lib/status";

describe("DEFAULT_WHMCS_STATUSES", () => {
  it("is a list containing only Active", () => {
    expect(DEFAULT_WHMCS_STATUSES).toEqual(["Active"]);
  });
});

describe("hostingState", () => {
  const now = new Date("2026-12-09T00:00:00Z");
  it("is none without a package", () => {
    expect(hostingState(base, now)).toBe("none");
  });
  it("is active for an Active package that is not overdue", () => {
    expect(hostingState({ ...base, hostingPackage: "Biz", hostingStatus: "Active", hostingDue: "2027-01-01T00:00:00Z" }, now)).toBe("active");
  });
  it("is expired for a non-active package", () => {
    expect(hostingState({ ...base, hostingPackage: "Biz", hostingStatus: "Suspended" }, now)).toBe("expired");
  });
  it("is expired for an Active package past its due date", () => {
    expect(hostingState({ ...base, hostingPackage: "Biz", hostingStatus: "Active", hostingDue: "2026-12-01T00:00:00Z" }, now)).toBe("expired");
  });
});
