import { splitNameAndTld } from "@/lib/domain";
import type { AvailabilityResult } from "@/lib/reseller";
import { ValidationError } from "@/lib/services/errors";
import { SUPPORTED_TLDS } from "@/lib/tlds";

export { ValidationError };

type Deps = {
  checkAvailability: (name: string, tlds: string[]) => Promise<AvailabilityResult[]>;
  logAvailability: (entry: { name: string; tlds: string[]; results: unknown; checkedAt: Date }) => Promise<void>;
};

const NAME = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export function createAvailabilityService(deps: Deps) {
  return async function check(input: string, requestedTlds: string[]): Promise<AvailabilityResult[]> {
    const supported: readonly string[] = SUPPORTED_TLDS;
    const { name, tld } = splitNameAndTld(input ?? "", [...supported]);
    if (!NAME.test(name)) {
      throw new ValidationError("Enter a domain name using letters, numbers and hyphens (e.g. adndiginet).");
    }
    const tlds = [...new Set([...requestedTlds.map((t) => t.trim().toLowerCase().replace(/^\./, "")), ...(tld ? [tld] : [])])].filter(Boolean);
    const unsupported = tlds.filter((t) => !supported.includes(t));
    if (unsupported.length) throw new ValidationError(`Unsupported TLD(s): ${unsupported.map((t) => `.${t}`).join(", ")}`);
    if (!tlds.length) throw new ValidationError("Choose at least one TLD.");

    const results = await deps.checkAvailability(name, tlds);
    // Best-effort and non-blocking: a slow database must not delay the answer.
    void deps.logAvailability({ name, tlds, results, checkedAt: new Date() }).catch(() => {});
    return results;
  };
}
