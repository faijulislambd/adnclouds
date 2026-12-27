import type { Plan } from "@/lib/data/plans";
import { cn } from "@/lib/utils";
import { specIcons } from "./icons";

/** Spec bars relative to the largest plan in the same range. Animates scaleX only. */
export function SpecBars({ plan, range, large }: { plan: Plan; range: Plan[]; large?: boolean }) {
  return (
    <dl className={cn("grid", large ? "gap-7" : "gap-5")}>
      {plan.specs.map((s, i) => {
        const max = Math.max(...range.map((p) => p.specs[i].amount));
        const Icon = specIcons[s.key];
        return (
          <div key={s.key} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-2">
            <dt className="flex items-center gap-2 text-sm text-muted-foreground"><Icon aria-hidden className="size-4 self-center text-primary" /> {s.label}</dt>
            <dd className={cn("font-mono font-bold text-foreground", large ? "text-3xl sm:text-4xl" : "text-base")}>{s.value}</dd>
            <dd aria-hidden className={cn("col-span-2 overflow-hidden rounded-full bg-accent", large ? "h-3" : "h-1.5")}>
              <div className="h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out" style={{ transform: `scaleX(${Math.max(s.amount / max, 0.02)})` }} />
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
