import { describe, expect, it } from "vitest";
import { dayRange, formatDhaka, monthRange, parseWhmcsDate } from "@/lib/dates";

const unix = (iso: string) => Date.parse(iso) / 1000;

describe("monthRange", () => {
  it("covers a Dhaka calendar month", () => {
    const r = monthRange(2026, 12);
    expect(r.start).toBe(unix("2026-12-01T00:00:00+06:00"));
    expect(r.end).toBe(unix("2027-01-01T00:00:00+06:00") - 1);
  });

  it("includes late-night expiry on the last Dhaka day", () => {
    const r = monthRange(2026, 12);
    const t = unix("2026-12-31T23:30:00+06:00");
    expect(t >= r.start && t <= r.end).toBe(true);
  });

  it("excludes early-morning Dhaka expiry from the previous month", () => {
    const nov = monthRange(2026, 11);
    const t = unix("2026-12-01T00:10:00+06:00");
    expect(t <= nov.end).toBe(false);
  });
});

describe("dayRange", () => {
  it("uses Dhaka calendar days of the given dates", () => {
    const r = dayRange(new Date(2026, 11, 5), new Date(2026, 11, 9));
    expect(r.start).toBe(unix("2026-12-05T00:00:00+06:00"));
    expect(r.end).toBe(unix("2026-12-10T00:00:00+06:00") - 1);
  });
});

describe("formatDhaka", () => {
  it("formats in Asia/Dhaka", () => {
    expect(formatDhaka("2026-12-07T20:00:00Z")).toBe("08 Dec 2026");
  });
  it("renders a dash for missing values", () => {
    expect(formatDhaka(undefined)).toBe("—");
  });
});

describe("parseWhmcsDate", () => {
  it("treats 0000-00-00 as missing", () => {
    expect(parseWhmcsDate("0000-00-00")).toBeUndefined();
    expect(parseWhmcsDate("")).toBeUndefined();
  });
  it("parses YYYY-MM-DD as Dhaka midnight", () => {
    expect(parseWhmcsDate("2026-12-15")).toBe("2026-12-14T18:00:00.000Z");
  });
});
