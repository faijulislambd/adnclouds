"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { Price } from "@/components/shared/price";
import { useCases } from "@/lib/data/plans";

/** "What are you building?" The domain search now sits in the hero above. */
export function CommandPanel() {
  const [useCase, setUseCase] = useState<(typeof useCases)[number]>(useCases[0]);
  const { plan } = useCase;
  return (
    <div className="rounded-[28px] border border-border bg-card p-4 shadow-raised sm:p-6">
      <h2 className="font-heading text-xl font-semibold text-foreground">Find a plan</h2>
          <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
            <fieldset>
              <legend className="text-sm font-medium text-foreground">What are you building?</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {useCases.map((u) => (
                  <button key={u.id} type="button" aria-pressed={u.id === useCase.id} onClick={() => setUseCase(u)} className="min-h-11 rounded-full border border-field-border px-4 text-[15px] font-medium text-foreground transition-colors hover:bg-muted aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                    {u.label}
                  </button>
                ))}
              </div>
              <p aria-live="polite" className="mt-4 text-ink-body"><b className="font-semibold text-foreground">{plan.tier}, {plan.label}.</b> {useCase.why}</p>
            </fieldset>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <p className="text-muted-foreground"><Price value={plan.price} className="text-3xl text-foreground" /> /{plan.period}</p>
              <a href={plan.href} className={cta("solid", "rounded-full")}>Choose this plan <ArrowRight aria-hidden /></a>
            </div>
          </div>
    </div>
  );
}
