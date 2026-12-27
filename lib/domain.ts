/** Domain-name parsing shared by the search form and the API route. */
const LABEL = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;
const TLD = /^(\.[a-z]{2,63}){1,2}$/;

export type ParsedDomain = { sld: string; tld: string; domain: string } | { error: string };

/** Accepts "name", "name.com" or a pasted URL. A pasted extension wins over `defaultTld`. */
export function parseDomain(raw: string, defaultTld: string): ParsedDomain {
  const host = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/[/?#:].*$/, "")
    .replace(/\.$/, "");
  if (!host) return { error: "Enter a domain name to search." };
  if (/\s/.test(host)) return { error: "Domain names can't contain spaces. Try a hyphen instead." };
  const dot = host.indexOf(".");
  const sld = dot === -1 ? host : host.slice(0, dot);
  const tld = dot === -1 ? defaultTld : host.slice(dot);
  if (sld.length > 63) return { error: "That name is too long. Use 63 characters or fewer." };
  if (sld.startsWith("-") || sld.endsWith("-")) return { error: "Names can't start or end with a hyphen." };
  if (!LABEL.test(sld)) return { error: "Use only letters, numbers and hyphens." };
  if (!TLD.test(tld)) return { error: "That extension doesn't look right. Try .com or .com.bd." };
  return { sld, tld, domain: sld + tld };
}

export type DomainCheckResponse =
  | { status: "available" | "unavailable"; domain: string }
  | { status: "unconfigured"; domain: string }
  | { status: "invalid" | "error"; message: string };
