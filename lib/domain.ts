/* Domain search, shared by the search bar, the results modal and the /api/domains routes.
   Availability and prices come only from our Reseller API, through /api/domains/search. Nothing here invents one. */

/** Answers from the Reseller API, as they come. */
export type DomainStatus = "available" | "regthroughus" | "regthroughothers" | "unknown";

/** One row the browser receives. Prices only where the API gives one. */
export type DomainRow = { domain: string; tld: string; status: DomainStatus; priceBdt: number | null; priceUsd: number | null; action: string | null };

/** GET /api/domains/search: exactly this, nothing more from the upstream API. */
export type SearchResponse = { query: string; sld: string; typedTld: string | null; results: DomainRow[] };
export type SearchError = { error: string };

/** Always first, with no price or status: these are sold by phone. */
export const PINNED_TLDS = ["bd", "com.bd"] as const;
/** After the pinned rows and the visitor's own extension, in this order. */
export const TOP_TLDS = ["com", "net", "org", "xyz", "info", "co", "io", "ai", "app", "online", "shop", "store", "site", "top", "tech", "dev", "me", "biz"];
/** At most this many extensions per request, for the API and for each "Show more" batch. */
export const BATCH = 20;

export const isPinned = (tld: string | null): tld is (typeof PINNED_TLDS)[number] => !!tld && (PINNED_TLDS as readonly string[]).includes(tld);

/** Trims, lowercases and strips a scheme, "www.", paths, ports and spaces: "https://www.Shop.com.bd/about" → "shop.com.bd". */
export function normalise(raw: string) {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, "")
    .replace(/^www\./, "")
    .replace(/[/?#:].*$/, "")
    .replace(/\s+/g, "")
    .replace(/\.+$/, "");
}

const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export type Parsed = { sld: string; typedTld: string | null; domain: string | null } | { error: string };

/**
 * Splits a search into the name and the extension, matching the LONGEST extension we sell, so "shop.com.bd" is
 * "shop" + "com.bd" (not "bd") and "adndiginet.net" is "adndiginet" + "net". Without a known extension the whole
 * text is the name ("mybrand").
 */
export function parseSearch(raw: string, known: ReadonlySet<string>): Parsed {
  const host = normalise(raw);
  if (!host) return { error: "Enter a name to search, for example mybrand." };
  const labels = host.split(".");
  let sld = host;
  let typedTld: string | null = null;
  for (let i = 1; i < labels.length; i++) {
    const suffix = labels.slice(i).join(".");
    if (known.has(suffix)) {
      sld = labels.slice(0, i).join(".");
      typedTld = suffix;
      break;
    }
  }
  if (!typedTld && labels.length > 1) return { error: `We can't register .${labels.slice(1).join(".")} names. Try .com or .com.bd.` };
  if (sld.includes(".")) return { error: "Enter one name, without dots. For example mybrand or mybrand.com." };
  if (sld.length > 63) return { error: "That name is too long. Use 63 characters or fewer." };
  if (sld.startsWith("-") || sld.endsWith("-")) return { error: "Names can't start or end with a hyphen." };
  if (!LABEL.test(sld)) return { error: "Use only letters, numbers and hyphens." };
  return { sld, typedTld, domain: typedTld ? `${sld}.${typedTld}` : null };
}

/** The first view after the pinned rows: the visitor's own extension, then the top list, without repeats. */
export function firstView(typedTld: string | null, sellable: ReadonlySet<string>) {
  const list = typedTld && !isPinned(typedTld) ? [typedTld, ...TOP_TLDS] : TOP_TLDS;
  return [...new Set(list)].filter((t) => sellable.has(t) && !isPinned(t));
}

/** "৳1,987" */
export const formatBdt = (n: number) => `৳${Math.round(n).toLocaleString("en-US")}`;
