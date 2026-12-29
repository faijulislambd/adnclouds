/** Asia/Dhaka is UTC+6 all year (no DST). */
const DHAKA_OFFSET_S = 6 * 3600;

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH = /^(\d{4})-(\d{2})$/;

/** Unix seconds of 00:00 Dhaka time on the given calendar day. */
function dhakaMidnight(y, m, d) {
  return Date.UTC(y, m - 1, d) / 1000 - DHAKA_OFFSET_S;
}

function parseDay(value) {
  const m = DAY.exec(value ?? "");
  if (!m) return undefined;
  const [y, mo, d] = [+m[1], +m[2], +m[3]];
  const t = new Date(Date.UTC(y, mo - 1, d));
  return t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? [y, mo, d] : undefined;
}

/**
 * Turns ?month=YYYY-MM or ?from=YYYY-MM-DD&to=YYYY-MM-DD (Dhaka calendar days, inclusive)
 * into unix seconds. Returns undefined when neither is given; throws on bad input.
 */
export function parseDateRange({ month, from, to }) {
  if (month) {
    const m = MONTH.exec(month);
    if (!m || +m[2] < 1 || +m[2] > 12) throw new RangeError("month must look like 2026-12");
    const [y, mo] = [+m[1], +m[2]];
    return { start: dhakaMidnight(y, mo, 1), end: dhakaMidnight(mo === 12 ? y + 1 : y, mo === 12 ? 1 : mo + 1, 1) - 1 };
  }
  if (!from && !to) return undefined;
  const f = parseDay(from);
  const t = parseDay(to);
  if (!f || !t) throw new RangeError("from and to must both be dates like 2026-12-01");
  const start = dhakaMidnight(...f);
  const end = dhakaMidnight(...t) + 86400 - 1;
  if (end < start) throw new RangeError("to must be on or after from");
  if (end - start > 366 * 86400) throw new RangeError("choose a range of one year or less");
  return { start, end };
}

/** Unix seconds (string or number) → ISO string, or undefined. */
export function unixToIso(value) {
  const n = Number(value);
  return value !== undefined && value !== null && value !== "" && Number.isFinite(n) && n > 0
    ? new Date(n * 1000).toISOString()
    : undefined;
}
