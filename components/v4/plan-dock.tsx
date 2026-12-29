"use client";

import { useState } from "react";
import { Columns3, X } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { PlanSlider } from "@/components/shared/plan-slider";
import { Price } from "@/components/shared/price";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { allPlans, products, type Plan } from "@/lib/data/plans";
import { COMPARE_MAX, toggleCompare, updatePlans, usePlanState } from "@/lib/plan-store";
import { cn } from "@/lib/utils";

const find = (id: string | null) => allPlans.find((p) => p.id === id);
const sheet = "max-h-[92svh] gap-0 overflow-y-auto overscroll-contain bg-background p-5 text-base md:p-8 [&_[data-slot=sheet-close]]:size-11";

const rows: { label: string; value: (p: Plan) => string }[] = [
  { label: "Memory", value: (p) => p.specs.find((s) => s.key === "memory")!.value },
  { label: "CPU", value: (p) => { const c = p.specs.find((s) => s.key === "cpu"); return c ? `${c.value} ${c.label}` : "Not listed"; } },
  { label: "Storage", value: (p) => p.specs.find((s) => s.key === "storage")!.value },
  { label: "Bandwidth", value: (p) => p.specs.find((s) => s.key === "bandwidth")?.value ?? "Unlimited" },
  { label: "Billed", value: (p) => (p.period === "Year" ? "Yearly" : "Monthly") },
];

/** The bar at the bottom of every Version 4 page: the visitor's plan, and the plans they are comparing. */
export function PlanDock() {
  const { picked, compare } = usePlanState();
  const [open, setOpen] = useState<"change" | "compare" | null>(null);
  const plan = find(picked);
  const list = compare.map(find).filter((p): p is Plan => !!p);
  const dismiss = () => updatePlans({ picked: null, compare: [] });
  return (
    <>
      {(plan || list.length > 0) && (
        <section data-plan-dock aria-label="Your plan" className="page-in fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card shadow-raised xl:left-[232px] print:hidden">
          <div className="mx-auto flex h-18 max-w-[1240px] items-center gap-2 px-3 sm:gap-3 md:px-8">
            {plan ? (
              <p className="min-w-0 flex-1 leading-5">
                <span className="block truncate font-heading font-semibold text-foreground"><span className="max-sm:sr-only">Your plan: </span>{plan.label}<span className="max-md:hidden">, {plan.tier}</span></span>
                <span className="block text-sm whitespace-nowrap text-muted-foreground"><Price value={plan.price} brand className="text-foreground" /> /{plan.period}</span>
              </p>
            ) : <p className="flex-1 font-heading font-semibold text-foreground">Compare plans</p>}
            {list.length > 0 && <button type="button" onClick={() => setOpen("compare")} className={cta("outline", "rounded-md px-3")}><Columns3 aria-hidden /><span className="max-sm:sr-only">Compare</span> {list.length}</button>}
            {plan && <button type="button" onClick={() => setOpen("change")} className={cta("outline", "rounded-md px-3 sm:px-5")}>Change</button>}
            {plan && <a href={plan.href} className={cta("solid", "rounded-md px-3 sm:px-5")}>Order</a>}
            <button type="button" aria-label="Close this bar" onClick={dismiss} className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"><X aria-hidden className="size-5" /></button>
          </div>
        </section>
      )}
      <Sheet open={open === "change"} onOpenChange={(o) => setOpen(o ? "change" : null)}>
        <SheetContent side="bottom" className={sheet}>
          <div className="mx-auto w-full max-w-[1100px]">
            <SheetTitle className="text-2xl font-semibold">Change your plan</SheetTitle>
            <SheetDescription className="mt-1 mb-6 text-base">Your choice is saved as you slide.</SheetDescription>
            <PlanSlider />
          </div>
        </SheetContent>
      </Sheet>
      <Sheet open={open === "compare" && list.length > 0} onOpenChange={(o) => setOpen(o ? "compare" : null)}>
        <SheetContent side="bottom" className={sheet}>
          <div className="mx-auto w-full max-w-[1100px]">
            <SheetTitle className="text-2xl font-semibold">Compare plans</SheetTitle>
            <SheetDescription className="mt-1 text-base">{list.length < COMPARE_MAX ? `Add up to ${COMPARE_MAX} plans from any pricing card.` : "Remove one to add another."}</SheetDescription>
            <div data-lenis-prevent className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Plan comparison">
              <table className="w-full min-w-[560px] table-fixed text-left">
                <thead>
                  <tr className="border-b-2 border-foreground align-top">
                    <th scope="col" className="w-28 py-3 text-sm font-normal text-muted-foreground">Plan</th>
                    {list.map((p) => (
                      <th key={p.id} scope="col" className="px-3 py-3 font-heading">
                        <span className="block text-sm font-normal text-muted-foreground">{products[p.product].short}</span>
                        <span className="block text-lg leading-6 font-semibold text-foreground">{p.label}</span>
                        <span className="block font-normal text-foreground">{p.tier}</span>
                        <span className="mt-2 block font-normal text-foreground"><Price value={p.price} brand className="text-xl" /> /{p.period}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.label} className="border-b border-border"><th scope="row" className="py-3 text-sm font-normal text-muted-foreground">{r.label}</th>{list.map((p) => <td key={p.id} className="px-3 py-3 font-mono font-bold text-foreground">{r.value(p)}</td>)}</tr>
                  ))}
                  <tr>
                    <td />
                    {list.map((p) => (
                      <td key={p.id} className="px-3 py-4">
                        <a href={p.href} className={cta("solid", "w-full rounded-md")}>Order<span className="sr-only"> {p.label}</span></a>
                        <button type="button" onClick={() => toggleCompare(p.id)} className="mt-1 min-h-11 w-full text-sm font-semibold text-foreground underline-offset-4 hover:underline">Remove<span className="sr-only"> {p.label}</span></button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

/** Goes under a pricing card, never inside it. */
export function CompareButton({ plan }: { plan: Plan }) {
  const { compare } = usePlanState();
  const on = compare.includes(plan.id);
  const full = !on && compare.length >= COMPARE_MAX;
  return (
    <button type="button" aria-pressed={on} disabled={full} onClick={() => toggleCompare(plan.id)} className={cn("min-h-12 w-full border-t border-border bg-card px-4 font-heading text-[15px] font-semibold text-foreground transition-colors hover:bg-accent disabled:text-muted-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground")}>
      {on ? "Comparing. Click to remove" : full ? `Compare is full (${COMPARE_MAX} plans)` : "+ Compare"}<span className="sr-only">: {plan.label}, {plan.tier}</span>
    </button>
  );
}
