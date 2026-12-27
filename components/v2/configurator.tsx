"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { specIcons } from "@/components/shared/icons";
import { Price } from "@/components/shared/price";
import { useVpsConfig } from "@/components/shared/use-plan-picker";
import { operatingSystems } from "@/lib/data/plans";
import { cn } from "@/lib/utils";
import { Console } from "./kit";

const chip = "min-h-11 rounded-md border border-field-border bg-background px-4 text-[15px] font-medium text-foreground transition-colors duration-150 hover:border-foreground aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:text-accent-foreground aria-pressed:shadow-[inset_0_0_0_1px_var(--primary)]";

function Step({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b border-border p-5 last:border-b-0 sm:p-6">
      <legend className="float-left mb-4 w-full font-heading text-base font-semibold text-foreground"><span className="mr-3 font-mono text-primary">{n}</span>{title}</legend>
      <div className="clear-both flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

/** Old value slides up and out while the new one slides in. */
function Swap({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className={cn("relative inline-flex overflow-hidden", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={id} initial={{ y: reduce ? 0 : 14, opacity: 0 }} animate={{ y: 0, opacity: 1, transition: { duration: 0.24, ease: "easeOut" } }} exit={{ y: reduce ? 0 : -14, opacity: 0, transition: { duration: 0.15 } }} className="inline-block">
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Configurator() {
  const { type, setType, plans, plan, setPlanId, os, setOs } = useVpsConfig();
  return (
    <Console title="Cloud VPS configurator">
      <div className="grid lg:grid-cols-[1.35fr_1fr]">
        <div className="lg:min-h-[430px]">
          <Step n="01" title="CPU type">
            {(["shared", "dedicated"] as const).map((t) => <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className={chip}>{t === "shared" ? "Shared" : "Dedicated"}</button>)}
            <p className="mt-1 w-full text-sm text-muted-foreground">{type === "shared" ? "Cost-effective: CPU is shared with other servers." : "Steady performance: CPU cores are reserved for you."}</p>
          </Step>
          <Step n="02" title="RAM size">
            {plans.map((p) => <button key={p.id} type="button" aria-pressed={p.id === plan.id} aria-label={`${p.specs[0].amount} GB, ${p.tier}`} onClick={() => setPlanId(p.id)} className={cn(chip, "font-mono")}>{p.specs[0].amount} GB</button>)}
          </Step>
          <Step n="03" title="Operating system">
            {operatingSystems.map((o) => <button key={o} type="button" aria-pressed={o === os} onClick={() => setOs(o)} className={chip}>{o}</button>)}
          </Step>
        </div>
        <div className="flex flex-col border-t border-border bg-muted p-5 sm:p-6 lg:border-t-0 lg:border-l">
          <p role="status" className="sr-only">{plan.label}, {plan.tier}, {os}: {plan.price} per month</p>
          <p className="font-heading text-lg font-semibold text-foreground"><Swap id={plan.id}>{plan.label}, {plan.tier}</Swap></p>
          <dl className="mt-3">
            {plan.specs.map((s) => {
              const Icon = specIcons[s.key];
              return (
                <div key={s.key} className="flex min-h-10 items-center justify-between border-b border-border">
                  <dt className="flex items-center gap-2 text-sm text-muted-foreground"><Icon aria-hidden className="size-4 text-primary" /> {s.label}</dt>
                  <dd className="font-mono font-bold text-foreground"><Swap id={s.value}>{s.value}</Swap></dd>
                </div>
              );
            })}
            <div className="flex min-h-10 items-center justify-between border-b border-border"><dt className="text-sm text-muted-foreground">System</dt><dd className="font-mono font-bold text-foreground"><Swap id={os}>{os}</Swap></dd></div>
            <div className="flex min-h-10 items-center justify-between"><dt className="text-sm text-muted-foreground">Set-up fee</dt><dd><Price value="৳0" className="text-primary" /></dd></div>
          </dl>
          <div className="mt-auto pt-6">
            <p className="flex items-baseline gap-2 text-foreground"><Swap id={plan.price}><Price value={plan.price} className="text-4xl leading-tight sm:text-[44px]" /></Swap><span className="text-muted-foreground">/{plan.period}</span></p>
            <a href={plan.href} className={cta("solid", "mt-4 w-full rounded-md")}>Order in Portal <ArrowRight aria-hidden /></a>
            <p className="mt-3 text-sm text-muted-foreground">Confirm your operating system in the portal when you order.</p>
          </div>
        </div>
      </div>
    </Console>
  );
}
