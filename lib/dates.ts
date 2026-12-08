/** Asia/Dhaka helpers. Dhaka is UTC+6 with no DST, so offsets are fixed. */
export const DHAKA_TZ = "Asia/Dhaka";
const OFFSET_MS = 6 * 60 * 60 * 1000;

export type UnixRange = { start: number; end: number };

/** Unix seconds of Dhaka midnight for the given calendar date (month 1-12). */
function dhakaMidnight(year: number, month1to12: number, day: number): number {
  return (Date.UTC(year, month1to12 - 1, day) - OFFSET_MS) / 1000;
}

/** Whole Dhaka calendar month: [first second, last second]. */
export function monthRange(year: number, month1to12: number): UnixRange {
  return { start: dhakaMidnight(year, month1to12, 1), end: dhakaMidnight(year, month1to12 + 1, 1) - 1 };
}

/**
 * Inclusive Dhaka day range. `from`/`to` are calendar picks (their local
 * Y/M/D is what the user clicked), interpreted as Dhaka days.
 */
export function dayRange(from: Date, to: Date): UnixRange {
  const start = dhakaMidnight(from.getFullYear(), from.getMonth() + 1, from.getDate());
  const end = dhakaMidnight(to.getFullYear(), to.getMonth() + 1, to.getDate() + 1) - 1;
  return { start, end };
}

/** Current year and month (1-12) in Dhaka. */
export function dhakaNow(now: Date = new Date()): { year: number; month: number } {
  const d = new Date(now.getTime() + OFFSET_MS);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
}

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: DHAKA_TZ,
  day: "2-digit",
  month: "short",
  year: "numeric",
});

/** "08 Dec 2026" in Dhaka time, or "—" when missing/invalid. */
export function formatDhaka(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return formatter.format(d);
}

/** WHMCS "YYYY-MM-DD" → ISO at Dhaka midnight; "0000-00-00"/empty → undefined. */
export function parseWhmcsDate(s?: string | null): string | undefined {
  const m = s?.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m || m[1] === "0000") return undefined;
  return new Date(dhakaMidnight(+m[1], +m[2], +m[3]) * 1000).toISOString();
}

/** Unix seconds → ISO string, or undefined for empty/invalid values. */
export function unixToIso(value: unknown): string | undefined {
  const n = typeof value === "string" ? Number(value) : typeof value === "number" ? value : NaN;
  if (!Number.isFinite(n) || n <= 0) return undefined;
  return new Date(n * 1000).toISOString();
}
