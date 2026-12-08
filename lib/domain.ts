/** Lower-cases and strips scheme, "www.", path, port and trailing dot. */
export function normalizeDomain(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, "")
    .replace(/[/?#].*$/, "")
    .replace(/:\d+$/, "")
    .replace(/^www\./, "")
    .replace(/\.+$/, "");
}

/** Splits "foo.com.bd" into name + the longest matching known TLD. */
export function splitNameAndTld(input: string, knownTlds: string[]): { name: string; tld?: string } {
  const domain = normalizeDomain(input);
  const match = [...knownTlds]
    .sort((a, b) => b.length - a.length)
    .find((tld) => domain.endsWith(`.${tld}`) && domain.length > tld.length + 1);
  return match ? { name: domain.slice(0, -(match.length + 1)), tld: match } : { name: domain };
}
