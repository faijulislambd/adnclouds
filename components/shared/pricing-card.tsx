import type { Plan } from "@/lib/data/plans";
import { PricingCard } from "./pricing-card-variants";

/**
 * ADN's pricing card, measured from adndiginet.com on 2026-12-27, in one design per version
 * (see pricing-card-variants.tsx). Change it there only.
 */
export { PricingCard };
export { CardVariantProvider, type CardVariant } from "./pricing-card-variants";

/** Three cards per row on desktop, with any leftovers centred, like the live site. */
export function PlanGrid({ plans, headingLevel, footer }: { plans: readonly Plan[]; headingLevel?: "h3" | "h4"; footer?: (plan: Plan) => React.ReactNode }) {
  return (
    <ul className="flex flex-wrap justify-center gap-8">
      {plans.map((p) => <li key={p.id} className="flex w-full flex-col md:w-[calc(50%-1rem)] xl:w-[calc((100%-4rem)/3)]"><PricingCard plan={p} headingLevel={headingLevel} className={footer && "h-auto grow"} />{footer?.(p)}</li>)}
    </ul>
  );
}
