import { Check, Globe } from "lucide-react";
import { Flip } from "@/components/shared/plan-slider";
import { hostingPlans, type Plan } from "@/lib/data/plans";
import { cn } from "@/lib/utils";

/** The visitor's address in a browser window. One more block of the page fills in with every bigger plan. */
export function BrowserMock({ domain, plan }: { domain: string; plan: Plan }) {
  const filled = hostingPlans.indexOf(plan) + 1;
  const name = domain.split(".")[0];
  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-raised">
        <div className="flex h-13 items-center gap-4 bg-teal-900 px-4">
          <span aria-hidden className="flex gap-1.5">{[0, 1, 2].map((i) => <span key={i} className="size-3 rounded-full bg-on-dark/30" />)}</span>
          <p className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full bg-background px-4 font-mono text-sm text-foreground"><Globe aria-hidden className="size-4 shrink-0 text-primary" /><span className="truncate"><span className="sr-only">Address: </span>{domain}</span></p>
        </div>
        <div aria-hidden className="p-5 sm:p-7">
          <div className="flex items-center justify-between gap-6 border-b border-border pb-4"><span className="min-w-0 truncate font-heading text-2xl font-bold sm:text-3xl">{name}</span><span className="flex shrink-0 gap-2">{[0, 1, 2].map((i) => <span key={i} className="h-2 w-8 rounded-full bg-accent" />)}</span></div>
          <div className="mt-5 grid grid-cols-5 gap-2.5">
            {hostingPlans.map((p, i) => (
              <span key={p.id} className="relative aspect-square overflow-hidden rounded-lg border border-border bg-muted">
                <span className={cn("absolute inset-0 origin-bottom transition-transform duration-300 ease-out", i % 3 ? "bg-primary" : "bg-teal-800", i >= filled && "scale-y-0")} style={{ transitionDelay: `${(i % 5) * 25}ms` }} />
              </span>
            ))}
          </div>
        </div>
      </div>
      <h3 className="mt-6 flex flex-wrap items-baseline gap-x-2 font-heading text-lg font-semibold"><Flip id={plan.id}>{plan.label}</Flip> includes</h3>
      {/* Plans list 8 or 9 features. The fixed height keeps the chapter still while sliding. */}
      <ul className="mt-3 grid min-h-[270px] content-start gap-x-6 gap-y-1.5 sm:min-h-[150px] sm:grid-cols-2">
        {plan.included.map((f) => <li key={f} className="flex items-start gap-2 text-[15px] leading-6 text-foreground/85"><Check aria-hidden className="mt-1 size-4 shrink-0 text-primary" /> {f}</li>)}
      </ul>
    </div>
  );
}
