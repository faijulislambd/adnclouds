import { describe, expect, it } from "vitest";
import { toCsv } from "@/lib/csv";
import type { DomainRow } from "@/lib/types";

const row: DomainRow = {
  domain: "foo.com",
  resellerExpiry: "2026-12-07T20:00:00Z",
  whmcsDomainDue: "2026-12-14T18:00:00.000Z",
  ownerName: 'Rahman, "Ltd"',
  phone: "+880.1711",
  email: "r@x.bd",
  inReseller: true,
  inWhmcs: true,
  externalRegistrar: false,
  whmcsStatus: "Active",
  invoiceNumber: "1042",
};

describe("toCsv", () => {
  const csv = toCsv([row, { ...row, domain: "bn.com", ownerName: "রহিম\nউদ্দিন", inWhmcs: false, whmcsStatus: undefined }]);
  const lines = csv.slice(1).split("\r\n");

  it("starts with a UTF-8 BOM and the exact header", () => {
    expect(csv.startsWith("﻿")).toBe(true);
    expect(lines[0]).toBe(
      "Due,Domain,Company,Owner,Phone,Email,Invoice",
    );
  });

  it("quotes commas and doubles quotes", () => {
    expect(lines[1]).toBe("15 Dec 2026,foo.com,—,\"Rahman, \"\"Ltd\"\"\",'+880.1711,r@x.bd,1042");
  });

  it("keeps Bangla text and quotes embedded newlines", () => {
    expect(csv).toContain('"রহিম\nউদ্দিন"');
  });

  it("neutralises spreadsheet formulas", () => {
    const out = toCsv([{ ...row, ownerName: "=HYPERLINK(1)" }]);
    expect(out).toContain("'=HYPERLINK(1)");
  });
});

describe("toCsv formula neutralising", () => {
  it("prefixes + and - payloads, including digit-led ones", () => {
    const out = toCsv([{ ...row, ownerName: "+HYPERLINK(1)", phone: "-1+cmd|' /C calc'!A0" }]);
    expect(out).toContain(",'+HYPERLINK(1),");
    expect(out).toContain(",'-1+cmd|' /C calc'!A0,");
  });
});
