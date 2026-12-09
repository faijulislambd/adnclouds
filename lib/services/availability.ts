import { splitNameAndTld } from "@/lib/domain";
import { quoteFor, type CostTable, type PricingConfig, type QuotedPrice } from "@/lib/pricing";
import type { AvailabilityResult } from "@/lib/reseller";
import { reason, ValidationError } from "@/lib/services/errors";
import { SUPPORTED_TLDS } from "@/lib/tlds";

export { ValidationError };

export type PricedResult = AvailabilityResult & { price?: QuotedPrice };
export type AvailabilityResponse = { results: PricedResult[]; warnings: string[] };

type Deps = {
  checkAvailability: (name: string, tlds: string[]) => Promise<AvailabilityResult[]>;
  logAvailability: (entry: { name: string; tlds: string[]; results: unknown; checkedAt: Date }) => Promise<void>;
  /** Reseller cost prices; optional so a pricing outage never blocks the check. */
  getCostPrices?: () => Promise<CostTable>;
  pricing?: () => PricingConfig;
};

const NAME = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export function createAvailabilityService(deps: Deps) {
  return async function check(input: string, requestedTlds: string[]): Promise<AvailabilityResponse> {
    const supported: readonly string[] = SUPPORTED_TLDS;
    const { name, tld } = splitNameAndTld(input ?? "", [...supported]);
    if (!NAME.test(name)) {
      throw new ValidationError("Enter a domain name using letters, numbers and hyphens (e.g. adndiginet).");
    }
    const tlds = [...new Set([...requestedTlds.map((t) => t.trim().toLowerCase().replace(/^\./, "")), ...(tld ? [tld] : [])])].filter(Boolean);
    const unsupported = tlds.filter((t) => !supported.includes(t));
    if (unsupported.length) throw new ValidationError(`Unsupported TLD(s): ${unsupported.map((t) => `.${t}`).join(", ")}`);
    if (!tlds.length) throw new ValidationError("Choose at least one TLD.");

    const warnings: string[] = [];
    const [results, costs] = await Promise.all([
      deps.checkAvailability(name, tlds),
      deps.getCostPrices
        ? deps.getCostPrices().catch((err: unknown) => {
            warnings.push(`Prices are unavailable right now (${reason(err)}).`);
            return undefined;
          })
        : Promise.resolve(undefined),
    ]);
    // Best-effort and non-blocking: a slow database must not delay the answer.
    void deps.logAvailability({ name, tlds, results, checkedAt: new Date() }).catch(() => {});

    if (!costs || !deps.pricing) return { results, warnings };
    const config = deps.pricing();
    return {
      results: results.map((r) => {
        const price = quoteFor(r.status, costs[r.tld], config);
        return price ? { ...r, price } : r;
      }),
      warnings,
    };
  };
}
