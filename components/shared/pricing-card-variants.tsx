"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Info, RotateCcw } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useCardStyle, type CardStyle } from "@/lib/card-style";
import { products, type Plan } from "@/lib/data/plans";
import { planDiff } from "@/lib/plan-diff";
import { cn } from "@/lib/utils";
import { Flip } from "./flip";
import { productIcons, specIcons } from "./icons";
import { Price } from "./price";
import { share } from "./spec-bars";

type CardProps = { plan: Plan; className?: string; headingLevel?: "h2" | "h3" | "h4" };

const billing = { Year: "Billed once a year, for 12 months of service. Renews at the same plan price.", monthly: "Billed every month through the ADN client portal." };

/* ── Pieces every variant shares, so all three show the same real data ── */

function Popular({ className }: { className?: string }) {
  return <p className={cn("mx-auto rounded-xl bg-brand-green px-3 py-2 font-heading text-sm font-medium text-on-green shadow-sm md:absolute md:top-5 md:right-5", className)}>Popular</p>;
}

function Heading({ plan, H, id }: { plan: Plan; H: "h2" | "h3" | "h4"; id?: string }) {
  const Icon = productIcons[plan.product];
  return (
    <div className="flex items-center gap-4 sm:gap-6">
      <span className="flex size-[72px] shrink-0 items-center justify-center rounded-xl bg-accent text-primary"><Icon aria-hidden className="size-9" strokeWidth={1.5} /></span>
      <H id={id} tabIndex={id ? -1 : undefined} className="min-w-0 font-heading outline-none">
        <span className={cn("block text-base font-normal text-muted-foreground", plan.popular && "md:pr-12")}>{plan.label}</span>
        <span className="block text-xl leading-7 font-semibold text-foreground">{plan.tier}</span>
      </H>
    </div>
  );
}

/** Price, crossfaded when the plan changes, with a small note on how billing works. */
function PriceLine({ plan, className }: { plan: Plan; className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2 font-heading text-foreground", className)}>
      <Flip id={plan.price}><Price value={plan.price} brand className="text-3xl leading-tight lg:text-4xl" /></Flip>
      <span className="inline-flex items-center gap-1">
        /{plan.period}
        <Tooltip>
          <TooltipTrigger aria-label={`How ${plan.period === "Year" ? "yearly" : "monthly"} billing works`} className="inline-flex size-8 items-center justify-center self-center rounded-full text-muted-foreground transition-colors hover:text-foreground">
            <Info aria-hidden className="size-4" />
          </TooltipTrigger>
          <TooltipContent className="max-w-60 text-sm leading-5">{billing[plan.period]}</TooltipContent>
        </Tooltip>
      </span>
    </p>
  );
}

/** Rows rise in one after another when the list comes into view, and again when the plan changes. */
function Included({ plan, className }: { plan: Plan; className?: string }) {
  const list = useRef<HTMLUListElement>(null);
  const seen = useInView(list, { once: true, amount: 0.2 });
  return (
    <ul ref={list} data-in={seen || undefined} className={cn("space-y-3 font-heading text-base leading-6 text-foreground", className)}>
      {plan.included.map((f, i) => (
        <li key={f} style={{ animationDelay: `${i * 35}ms` }} className="row-in flex gap-3">
          <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full bg-check text-on-check"><Check className="size-3.5" strokeWidth={3} /></span>
          {f}
        </li>
      ))}
    </ul>
  );
}

function GetStarted({ plan, className }: { plan: Plan; className?: string }) {
  return (
    <a
      href={plan.href}
      className={cn(
        "group/go flex min-h-[68px] items-center justify-center gap-2 rounded-md border-2 border-brand-green px-5 text-center font-heading font-bold transition-colors duration-150 hover:border-teal-800 hover:bg-teal-800 hover:text-on-dark",
        plan.popular ? "bg-brand-green text-on-green" : "bg-card text-primary",
        className,
      )}
    >
      Get Started <span className="sr-only">with {plan.label}, {plan.tier}</span>
      <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover/go:translate-x-1 group-focus-visible/go:translate-x-1" />
    </a>
  );
}

const shell = (plan: Plan, className?: string) =>
  cn("relative flex h-full flex-col gap-4 bg-card p-5 text-left text-card-foreground md:p-8 lg:p-10", plan.popular && "border-2 border-brand-green", className);

/* ── 1. Classic+ : ADN's card, now responsive to the pointer ── */

function ClassicCard({ plan, className, headingLevel: H = "h3" }: CardProps) {
  return (
    <article data-popular={plan.popular || undefined} data-card="classic" className={cn(shell(plan, className), "transition-[translate,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-raised focus-within:-translate-y-1 focus-within:shadow-raised")}>
      {plan.popular && <span aria-hidden className="card-sheen pointer-events-none absolute -inset-0.5" />}
      {plan.popular && <Popular />}
      <Heading plan={plan} H={H} />
      <PriceLine plan={plan} className="mt-6" />
      <p className="font-heading font-bold text-foreground">What&apos;s included</p>
      <Included plan={plan} className="grow pb-2" />
      <GetStarted plan={plan} className="mt-auto" />
    </article>
  );
}

/* ── 2. Flip : key facts in front, everything included on the back ── */

function FlipCard({ plan, className, headingLevel: H = "h3" }: CardProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [back, setBack] = useState(false);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    document.getElementById(back ? `${id}-back` : `${id}-front`)?.focus();
  }, [back, id]);
  const turn = (to: boolean) => {
    moved.current = true;
    setBack(to);
  };
  const face = "relative flex flex-col gap-4 bg-card p-5 [grid-area:1/1] md:p-8 lg:p-10 [backface-visibility:hidden]";
  const border = plan.popular && "border-2 border-brand-green";
  return (
    <article data-popular={plan.popular || undefined} data-card="flip" className={cn("relative h-full text-left text-card-foreground [perspective:1400px]", className)}>
      <div
        className={cn("grid h-full", reduce ? "" : "transition-transform duration-[450ms] ease-[cubic-bezier(0.3,0.7,0.2,1)] [transform-style:preserve-3d]")}
        style={reduce ? undefined : { transform: back ? "rotateY(180deg)" : "none" }}
      >
        <section inert={back} aria-hidden={back || undefined} className={cn(face, border, reduce && "transition-opacity duration-150", reduce && back && "opacity-0")}>
          {plan.popular && <Popular />}
          <Heading plan={plan} H={H} id={`${id}-front`} />
          <PriceLine plan={plan} className="mt-4" />
          <div className="grow">
            <dl className="grid grid-cols-2 gap-3">
              {plan.specs.map((s) => {
                const Icon = specIcons[s.key];
                return (
                  <div key={s.key} className="rounded-lg bg-muted px-3 py-2.5">
                    <dt className="flex items-center gap-1.5 text-sm text-muted-foreground"><Icon aria-hidden className="size-4 shrink-0 text-primary" />{s.label}</dt>
                    <dd className="font-mono text-lg font-bold text-foreground">{s.value}</dd>
                  </div>
                );
              })}
            </dl>
            {/* Hosting has two headline specs: two of its features make up the four key facts. */}
            {plan.specs.length < 4 && (
              <ul className="mt-4 space-y-2.5 font-heading text-base text-foreground">
                {plan.included.filter((f) => !/memory/i.test(f)).slice(0, 4 - plan.specs.length).map((f) => (
                  <li key={f} className="flex gap-3"><span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full bg-check text-on-check"><Check className="size-3.5" strokeWidth={3} /></span>{f}</li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-sm text-muted-foreground">+ {plan.included.length - Math.max(4 - plan.specs.length, 0)} more on the back</p>
          </div>
          <GetStarted plan={plan} />
          <button type="button" aria-pressed={back} onClick={() => turn(true)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md font-heading text-[15px] font-semibold text-primary underline-offset-4 hover:underline">
            See everything included <RotateCcw aria-hidden className="size-4" />
          </button>
        </section>
        <section
          inert={!back}
          aria-hidden={!back || undefined}
          className={cn(face, border, reduce ? "transition-opacity duration-150" : "[transform:rotateY(180deg)]", reduce && !back && "opacity-0")}
        >
          <p id={`${id}-back`} tabIndex={-1} className="font-heading outline-none">
            <span className="block text-base text-muted-foreground">{plan.label}</span>
            <span className="block text-xl font-semibold text-foreground">Everything in {plan.tier}</span>
          </p>
          <Included plan={plan} className="grow" />
          <p className="text-sm leading-6 text-muted-foreground">{billing[plan.period]} Prices in Taka.</p>
          <GetStarted plan={plan} />
          <button type="button" aria-pressed={back} onClick={() => turn(false)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md font-heading text-[15px] font-semibold text-primary underline-offset-4 hover:underline">
            <ArrowLeft aria-hidden className="size-4" /> Back
          </button>
        </section>
      </div>
    </article>
  );
}

/* ── 3. Live Spec : gauges that move to the chosen plan, and what it adds ── */

/** Where each gauge was last, per range, so a new card starts there and moves to its own value. */
const lastShare = new Map<string, number>();

function Gauge({ plan, index, range }: { plan: Plan; index: number; range: Plan[] }) {
  const s = plan.specs[index];
  const key = `${plan.product}-${s.key}`;
  const target = share(s.amount, range.map((p) => p.specs[index].amount));
  const [shown, setShown] = useState(() => lastShare.get(key) ?? 0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(target));
    lastShare.set(key, target);
    return () => cancelAnimationFrame(id);
  }, [key, target]);
  const Icon = specIcons[s.key];
  const C = 2 * Math.PI * 26;
  return (
    <div className="flex flex-col items-center gap-1.5 text-center">
      <div className="relative size-[72px]">
        <svg aria-hidden viewBox="0 0 64 64" className="size-full -rotate-90">
          <circle cx="32" cy="32" r="26" fill="none" strokeWidth="6" className="stroke-accent" />
          <circle cx="32" cy="32" r="26" fill="none" strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - shown)} className="stroke-primary transition-[stroke-dashoffset] duration-500 ease-out" />
        </svg>
        <Icon aria-hidden className="absolute inset-0 m-auto size-5 text-primary" />
      </div>
      <dt className="text-sm leading-5 text-muted-foreground">{s.label}</dt>
      <dd className="font-mono text-base font-bold text-foreground">{s.value}</dd>
    </div>
  );
}

function SpecCard({ plan, className, headingLevel: H = "h3" }: CardProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const range = products[plan.product].plans;
  const smaller = range[range.indexOf(plan) - 1];
  const diff = planDiff(plan, smaller);
  const Sub = ({ h2: "h3", h3: "h4", h4: "h5" } as const)[H];
  return (
    <article data-popular={plan.popular || undefined} data-card="spec" className={cn(shell(plan, className), "gap-5")}>
      {plan.popular && <Popular />}
      <Heading plan={plan} H={H} />
      <PriceLine plan={plan} className="mt-2" />
      <dl className={cn("grid gap-3", plan.specs.length > 2 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2")}>
        {plan.specs.map((s, i) => <Gauge key={s.key} plan={plan} index={i} range={range} />)}
      </dl>
      <div className="min-h-[76px]">
        {smaller ? (
          <>
            <p className="text-sm text-muted-foreground">Compared with {smaller.label}</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {diff.map((d) => <li key={d} className="page-in rounded-full bg-success-tint px-3 py-1 font-mono text-sm font-semibold text-foreground">{d}</li>)}
            </ul>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">The smallest plan in this range.</p>
        )}
      </div>
      <div className="grow border-t border-border pt-2">
        <Sub className="font-heading">
          <button type="button" aria-expanded={open} aria-controls={`${id}-list`} onClick={() => setOpen((o) => !o)} className="flex min-h-11 w-full items-center justify-between gap-3 text-left font-bold text-foreground">
            What&apos;s included <span className="text-sm font-normal text-muted-foreground">{plan.included.length} items</span>
            <ChevronDown aria-hidden className={cn("ml-auto size-5 transition-transform duration-200", open && "rotate-180")} />
          </button>
        </Sub>
        <div id={`${id}-list`} className={cn("grid transition-[grid-template-rows] duration-300 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
          <div className="overflow-hidden" inert={!open}>
            {open && <Included plan={plan} className="pt-2 pb-3" />}
          </div>
        </div>
      </div>
      {/* On phones the button stays at the bottom of the screen while the card scrolls by. */}
      <div className="z-10 mt-auto max-md:sticky max-md:bottom-3">
        <GetStarted plan={plan} className="shadow-raised md:shadow-none" />
      </div>
    </article>
  );
}

/** ADN's pricing card in the design chosen with the "Card style" switch, or the one given by `variant`. */
export function PricingCard({ variant, ...props }: CardProps & { variant?: CardStyle }) {
  const saved = useCardStyle();
  const style = variant ?? saved;
  if (style === "flip") return <FlipCard {...props} />;
  if (style === "spec") return <SpecCard {...props} />;
  return <ClassicCard {...props} />;
}
