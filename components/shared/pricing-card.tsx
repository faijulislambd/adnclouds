import type { Plan } from "@/lib/data/plans";
import { CardStyleSwitch } from "./card-style-switch";
import { PricingCard } from "./pricing-card-variants";

/**
 * ADN's pricing card, measured from adndiginet.com on 2026-12-27, in three designs (Classic+, Flip, Live Spec).
 * Identical in every version: change it in pricing-card-variants.tsx only.
 */
export { PricingCard };

/** Three cards per row on desktop, with any leftovers centred, like the live site. */
export function PlanGrid({ plans, headingLevel, footer, switcher = true }: { plans: readonly Plan[]; headingLevel?: "h3" | "h4"; footer?: (plan: Plan) => React.ReactNode; switcher?: boolean }) {
  return (
    <>
      {switcher && <CardStyleSwitch className="mb-6 justify-end" />}
      <ul className="flex flex-wrap justify-center gap-8">
        {plans.map((p) => <li key={p.id} className="flex w-full flex-col md:w-[calc(50%-1rem)] xl:w-[calc((100%-4rem)/3)]"><PricingCard plan={p} headingLevel={headingLevel} className={footer && "h-auto grow"} />{footer?.(p)}</li>)}
      </ul>
    </>
  );
}
