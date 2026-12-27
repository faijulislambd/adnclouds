"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { planSize, planText, productKeys, products, type Plan, type Product } from "@/lib/data/plans";
import { updatePlans, usePlan, usePlanState } from "@/lib/plan-store";
import { cn } from "@/lib/utils";
import { PlanTabs } from "./plan-tabs";
import { Price } from "./price";
import { PricingCard } from "./pricing-card";
import { SpecBars } from "./spec-bars";

/** Swaps one real value for another. It never counts through values in between. */
export function Flip({ id, children, className }: { id: string; children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className={cn("relative inline-flex overflow-hidden", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={id}
          initial={{ y: reduce ? 0 : 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1, transition: { duration: 0.22, ease: "easeOut" } }}
          exit={{ y: reduce ? 0 : -14, opacity: 0, transition: { duration: 0.15 } }}
          className="inline-block"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** A range input with labelled steps. Shared by the plan and storage sliders. */
export function StepRange({ label, steps, index, onChange, valueText, marked }: {
  label: string;
  steps: number[];
  index: number;
  onChange: (i: number) => void;
  valueText: string;
  /** Steps to mark as Popular. */
  marked?: boolean[];
}) {
  const id = useId();
  // The thumb is 44px wide, so its centre travels from 22px to 100% - 22px.
  const at = (i: number) => ({ left: `calc(22px + (100% - 44px) * ${i / (steps.length - 1)})` });
  return (
    <div className="relative pb-11">
      <label htmlFor={id} className="sr-only">{label}</label>
      {marked?.map((m, i) => m && <span key={i} aria-hidden style={at(i)} className="absolute top-0 size-2 -translate-x-1/2 rounded-full bg-brand-green" />)}
      <input id={id} type="range" min={0} max={steps.length - 1} step={1} value={index} onChange={(e) => onChange(Number(e.target.value))} aria-valuetext={valueText} className="plan-range relative block" />
      {/* Mouse and touch shortcut. Keyboards and screen readers already have every step on the slider itself. */}
      <div aria-hidden>
        {steps.map((s, i) => (
          <button key={s} type="button" tabIndex={-1} data-tick onClick={() => onChange(i)} style={at(i)} className={cn("absolute bottom-0 flex h-11 min-w-7 -translate-x-1/2 items-center justify-center font-mono text-xs transition-colors sm:min-w-11 sm:text-sm", i === index ? "font-bold text-foreground" : "text-muted-foreground hover:text-foreground")}>
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function Neighbour({ plan, dir, onClick }: { plan?: Plan; dir: "smaller" | "bigger"; onClick: () => void }) {
  const bigger = dir === "bigger";
  return (
    <button
      type="button"
      disabled={!plan}
      onClick={onClick}
      className={cn("flex min-h-16 min-w-0 flex-col justify-center rounded-lg border border-field-border px-4 py-2 text-foreground transition-colors hover:border-primary hover:bg-accent disabled:invisible", bigger ? "items-end text-right" : "items-start text-left")}
    >
      <span className="flex items-center gap-1.5 text-sm font-semibold text-primary">{!bigger && <ArrowLeft aria-hidden className="size-4" />}{bigger ? "Bigger" : "Smaller"}{bigger && <ArrowRight aria-hidden className="size-4" />}</span>
      {plan && <span className="font-sans text-sm leading-5">{plan.label}, <span className="whitespace-nowrap"><Price value={plan.price} brand className="font-semibold" /></span></span>}
    </button>
  );
}

/** One product's slider: readout, steps, shortcuts, spec bars, and the matching card (or `aside`). */
export function SliderPanel({ product, scene, headingLevel, aside, stacked, bars = true, cardFooter }: {
  product: Product;
  /** Picture above the slider that reacts to it. */
  scene?: React.ReactNode;
  headingLevel?: "h2" | "h3" | "h4";
  /** Replaces the pricing card. `null` leaves it out. */
  aside?: React.ReactNode;
  /** Puts the card under the slider, for two sliders side by side. */
  stacked?: boolean;
  bars?: boolean;
  /** Extra controls under the card. The card itself never changes. */
  cardFooter?: (plan: Plan) => React.ReactNode;
}) {
  const { plan, plans, index, setIndex } = usePlan(product);
  const { amount, unit } = planSize(plan);
  return (
    <div data-plan-slider={product} className={cn("grid gap-x-12 gap-y-8", aside !== null && !stacked && "lg:grid-cols-[1fr_380px] lg:items-center")}>
      <div className="min-w-0 text-left">
        {scene}
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <p className="font-mono font-bold tracking-tight whitespace-nowrap text-foreground">
            <Flip id={`${product}-${amount}`} className="text-6xl leading-none sm:text-7xl">{amount}</Flip>
            <span className="ml-2 text-xl sm:text-2xl">GB {unit}</span>
          </p>
          <p className="font-heading">
            <span className="block text-sm text-muted-foreground">{plan.label}</span>
            <span className="block text-xl font-semibold text-foreground">{plan.tier}</span>
            {/* Where the card is not beside the slider, the price stays in view here. */}
            <span className={cn("block text-foreground", !stacked && "lg:hidden")}><Flip id={plan.price}><Price value={plan.price} brand className="text-xl" /></Flip> /{plan.period}</span>
          </p>
        </div>
        <div className="mt-6">
          <StepRange label={`${products[product].name}: ${unit === "RAM" ? "memory" : "storage"} size`} steps={plans.map((p) => planSize(p).amount)} index={index} onChange={setIndex} valueText={planText(plan)} marked={plans.map((p) => p.popular)} />
          <p aria-hidden className="mt-1 flex items-center gap-2 text-sm text-muted-foreground"><span className="size-2 rounded-full bg-brand-green" /> Popular. Sizes in GB of {unit === "RAM" ? "RAM" : "SSD storage"}.</p>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Neighbour dir="smaller" plan={plans[index - 1]} onClick={() => setIndex(index - 1)} />
          <Neighbour dir="bigger" plan={plans[index + 1]} onClick={() => setIndex(index + 1)} />
        </div>
        {bars && <div className="mt-8"><SpecBars plan={plan} range={plans} /></div>}
      </div>
      {/* Hosting plans list 8 or 9 features: the fixed height keeps the page still while sliding. */}
      {aside === undefined ? <div className={cn(product === "hosting" ? "min-h-[760px]" : "min-h-[560px]", "grid grid-rows-[1fr_auto]")}><PricingCard key={plan.id} plan={plan} headingLevel={headingLevel} className="page-in" />{cardFooter?.(plan)}</div> : aside}
    </div>
  );
}

/** The plan slider. Snaps to real plans only. Every slider on the site shares each product's position. */
export function PlanSlider({ only = productKeys, initial = only[0], both, scene, headingLevel, cardFooter }: {
  only?: Product[];
  initial?: Product;
  /** Adds a "Show both" view with Shared and Dedicated side by side. */
  both?: boolean;
  /** Picture above the slider that reacts to it. Left out of the side-by-side view. */
  scene?: React.ReactNode;
  headingLevel?: "h2" | "h3" | "h4";
  cardFooter?: (plan: Plan) => React.ReactNode;
}) {
  const [showBoth, setShowBoth] = useState(false);
  const { product: last, vps } = usePlanState();
  const panel = { headingLevel, cardFooter };
  if (only.length === 1) return <SliderPanel product={only[0]} scene={scene} {...panel} />;
  const product = only.includes(last) ? last : only[0] === "hosting" ? initial : vps;
  const items: { value: Product | "both"; label: string }[] = only.map((k) => ({ value: k, label: products[k].short }));
  if (both) items.push({ value: "both", label: "Show both" });
  return (
    <PlanTabs
      label="Product"
      value={showBoth ? "both" : product}
      onChange={(v) => {
        setShowBoth(v === "both");
        if (v !== "both") updatePlans({ product: v });
      }}
      items={items}
    >
      {showBoth ? (
        <div className="grid gap-x-12 gap-y-16 lg:grid-cols-2">
          {(["shared", "dedicated"] as const).map((k) => <SliderPanel key={k} product={k} stacked {...panel} />)}
        </div>
      ) : (
        <SliderPanel product={product} scene={scene} {...panel} />
      )}
    </PlanTabs>
  );
}
