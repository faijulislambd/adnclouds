"use client";

import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { useInView } from "motion/react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Info, RotateCcw } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { products, type Plan } from "@/lib/data/plans";
import { planDiff } from "@/lib/plan-diff";
import { cn } from "@/lib/utils";
import { Flip } from "./flip";
import { productIcons, specIcons } from "./icons";
import { Price } from "./price";
import { share } from "./spec-bars";
import { useReduce } from "./use-reduce";

/**
 * ADN's pricing card in four designs, one per version: "standard" (Versions 1, 3 and 5, the card measured from
 * adndiginet.com), "classic" (Classic+, Version 4), "flip" (Version 6) and "spec" (Live Spec, Version 2).
 * Each version's layout picks its design with <CardVariantProvider>. All four show the same real data.
 *
 * Colours: every filled button is the theme's primary green with its own text colour; the bright brand green is only
 * an accent, on the Popular badge and the popular card's border.
 */
export type CardVariant = "standard" | "classic" | "flip" | "spec";

const VariantContext = createContext<CardVariant>("standard");

/** Sets the pricing card design for everything inside, normally a version's whole layout. */
export function CardVariantProvider({ variant, children }: { variant: CardVariant; children: React.ReactNode }) {
  return <VariantContext value={variant}>{children}</VariantContext>;
}

type CardProps = { plan: Plan; className?: string; headingLevel?: "h2" | "h3" | "h4" };

const billing = { Year: "Billed once a year, for 12 months of service. Renews at the same plan price.", monthly: "Billed every month through the ADN client portal." };

/* ── Pieces the designs share ── */

function Popular({ className }: { className?: string }) {
  return <p className={cn("mx-auto rounded-xl bg-brand-green px-3 py-2 font-heading text-sm font-medium text-on-green shadow-sm md:absolute md:top-5 md:right-5", className)}>Popular</p>;
}

function Heading({ plan, H, id, className }: { plan: Plan; H: "h2" | "h3" | "h4"; id?: string; className?: string }) {
  const Icon = productIcons[plan.product];
  return (
    <div className={cn("flex items-center gap-4 sm:gap-6", className)}>
      <span className="flex size-[72px] shrink-0 items-center justify-center rounded-xl bg-accent text-primary"><Icon aria-hidden className="size-9" strokeWidth={1.5} /></span>
      <H id={id} tabIndex={id ? -1 : undefined} className="min-w-0 font-heading outline-none">
        <span className={cn("block text-base font-normal text-muted-foreground", plan.popular && "md:pr-20")}>{plan.label}</span>
        <span className="block text-xl leading-7 font-semibold text-foreground">{plan.tier}</span>
      </H>
    </div>
  );
}

function BillingTip({ plan }: { plan: Plan }) {
  return (
    <Tooltip>
      <TooltipTrigger aria-label={`How ${plan.period === "Year" ? "yearly" : "monthly"} billing works`} className="inline-flex size-11 items-center justify-center self-center rounded-full text-muted-foreground transition-colors hover:text-foreground">
        <Info aria-hidden className="size-4" />
      </TooltipTrigger>
      <TooltipContent className="max-w-60 text-sm leading-5">{billing[plan.period]}</TooltipContent>
    </Tooltip>
  );
}

/** The price, crossfaded when the plan changes (real prices only), with an optional note on how billing works. */
function PriceLine({ plan, className, tip = true, animate = true }: { plan: Plan; className?: string; tip?: boolean; animate?: boolean }) {
  const price = <Price value={plan.price} brand className="text-3xl leading-tight lg:text-4xl" />;
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2 font-heading text-foreground", className)}>
      {animate ? <Flip id={plan.price}>{price}</Flip> : price}
      <span className="inline-flex items-center gap-1">/{plan.period}{tip && <BillingTip plan={plan} />}</span>
    </p>
  );
}

/** The full "What's included" list. `stagger`: rows rise in one after another when the list comes into view. */
function Included({ plan, className, stagger = false }: { plan: Plan; className?: string; stagger?: boolean }) {
  const list = useRef<HTMLUListElement>(null);
  const seen = useInView(list, { once: true, amount: 0.2 });
  return (
    <ul ref={list} data-in={(stagger && seen) || undefined} className={cn("space-y-3 font-heading text-base leading-6 text-foreground", className)}>
      {plan.included.map((f, i) => (
        <li key={f} style={stagger ? { animationDelay: `${i * 35}ms` } : undefined} className={cn("flex gap-3", stagger && "row-in")}>
          <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full bg-check text-on-check"><Check className="size-3.5" strokeWidth={3} /></span>
          {f}
        </li>
      ))}
    </ul>
  );
}

/** Filled primary on the popular card, outlined primary on the others. */
function GetStarted({ plan, className, arrow = false }: { plan: Plan; className?: string; arrow?: boolean }) {
  return (
    <a
      href={plan.href}
      className={cn(
        "group/go flex min-h-[68px] items-center justify-center gap-2 rounded-md border-2 border-primary px-5 text-center font-heading font-bold transition-colors duration-150",
        plan.popular
          ? "bg-primary text-primary-foreground hover:border-brand-green-hover hover:bg-brand-green-hover"
          : "bg-card text-primary hover:bg-primary hover:text-primary-foreground",
        className,
      )}
    >
      Get Started <span className="sr-only">with {plan.label}, {plan.tier}</span>
      {arrow && <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover/go:translate-x-1 group-focus-visible/go:translate-x-1" />}
    </a>
  );
}

/** Every card keeps its border at all times, hovered or not: bright green on the popular card, the theme border otherwise. */
const edge = (plan: Plan) => (plan.popular ? "border-2 border-brand-green" : "border border-border");
const shell = (plan: Plan, className?: string) => cn("relative flex h-full flex-col gap-4 bg-card p-5 text-left text-card-foreground md:p-8 lg:p-10", edge(plan), className);
const lift = "transition-[translate,box-shadow] duration-200 ease-out hover:-translate-y-1 focus-within:-translate-y-1";

/* ── Standard: the card from adndiginet.com (Versions 1, 3 and 5) ── */

function StandardCard({ plan, className, headingLevel: H = "h3" }: CardProps) {
  return (
    <article data-popular={plan.popular || undefined} data-card="standard" className={shell(plan, className)}>
      {plan.popular && <Popular />}
      <Heading plan={plan} H={H} />
      <PriceLine plan={plan} className="mt-6" tip={false} animate={false} />
      <p className="font-heading font-bold text-foreground">What&apos;s included</p>
      <Included plan={plan} className="grow pb-2" />
      <GetStarted plan={plan} className="mt-auto" />
    </article>
  );
}

/* ── Classic+: the same layout, made interactive, with a receipt's details (Version 4) ── */

function ClassicCard({ plan, className, headingLevel: H = "h3" }: CardProps) {
  return (
    <article data-popular={plan.popular || undefined} data-card="classic" className={cn(shell(plan, className), lift, "hover:shadow-raised focus-within:shadow-raised")}>
      {plan.popular && <Popular />}
      <Heading plan={plan} H={H} />
      <div className="mt-4 border-t-2 border-dashed border-border pt-4">
        <PriceLine plan={plan} />
        <p className="mt-1 flex justify-between font-mono text-sm text-muted-foreground"><span>Set-up fee</span><span>৳0</span></p>
      </div>
      <p className="font-heading font-bold text-foreground">What&apos;s included</p>
      <Included plan={plan} stagger className="grow pb-2" />
      <GetStarted plan={plan} arrow className="mt-auto" />
    </article>
  );
}

/* ── Flip: light and airy, key facts in front, everything included on the back (Version 6) ── */

/** Three short facts for the front: the headline specs, then the plan's own features if it has fewer than three. */
function keyFacts(plan: Plan) {
  const specs = plan.specs.map((s) => ({ key: s.key as string, text: `${s.value} ${s.label.replace(/^(Virtual|Storage|Bandwidth)/, (m) => m.toLowerCase())}` }));
  const extras = plan.included.filter((f) => !/memory|storage/i.test(f)).map((f) => ({ key: f, text: f }));
  return [...specs, ...extras].slice(0, 3);
}

function FlipCard({ plan, className, headingLevel: H = "h3" }: CardProps) {
  const id = useId();
  const reduce = useReduce();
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
  const face = cn(
    "relative flex flex-col gap-5 rounded-3xl bg-card p-6 [grid-area:1/1] md:p-8 [backface-visibility:hidden]",
    "shadow-[0_24px_60px_-28px_rgb(0_126_64/0.35)] dark:shadow-[0_24px_60px_-28px_rgb(0_0_0/0.6)]",
    plan.popular ? "ring-2 ring-brand-green" : "ring-1 ring-border",
  );
  const link = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md font-heading text-[15px] font-semibold text-primary underline-offset-4 hover:underline";
  return (
    <article data-popular={plan.popular || undefined} data-card="flip" className={cn("relative h-full text-left text-card-foreground [perspective:1400px]", lift, className)}>
      <div
        className={cn("grid h-full", !reduce && "transition-transform duration-[450ms] ease-out [transform-style:preserve-3d]")}
        style={reduce ? undefined : { transform: back ? "rotateY(180deg)" : "none" }}
      >
        <section inert={back} aria-hidden={back || undefined} className={cn(face, reduce && "transition-opacity duration-200", reduce && back && "opacity-0")}>
          {plan.popular && <Popular />}
          <Heading plan={plan} H={H} id={`${id}-front`} />
          {/* The back's full list sets the card's height: the price and key facts sit in the middle of the space. */}
          <div className="flex grow flex-col justify-center gap-5 py-2">
          <PriceLine plan={plan} tip={false} className="[&_.text-3xl]:text-4xl lg:[&_.text-3xl]:text-5xl" />
          <ul aria-label="Key facts" className="flex flex-wrap gap-2">
            {keyFacts(plan).map((f) => {
              const Icon = specIcons[f.key as keyof typeof specIcons] ?? Check;
              return <li key={f.key} className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground"><Icon aria-hidden className="size-4 text-primary" />{f.text}</li>;
            })}
          </ul>
          <p className="text-sm leading-6 text-muted-foreground">{billing[plan.period]}</p>
          </div>
          <GetStarted plan={plan} className="rounded-xl" />
          <button type="button" aria-pressed={back} onClick={() => turn(true)} className={link}>
            See everything included <RotateCcw aria-hidden className="size-4" />
          </button>
        </section>
        <section
          inert={!back}
          aria-hidden={!back || undefined}
          className={cn(face, reduce ? "transition-opacity duration-200" : "[transform:rotateY(180deg)]", reduce && !back && "opacity-0")}
        >
          <p id={`${id}-back`} tabIndex={-1} className="font-heading outline-none">
            <span className="block text-base text-muted-foreground">{plan.label}</span>
            <span className="block text-xl font-semibold text-foreground">Everything in {plan.tier}</span>
          </p>
          <Included plan={plan} className="grow" />
          <GetStarted plan={plan} className="rounded-xl" />
          <button type="button" aria-pressed={back} onClick={() => turn(false)} className={link}>
            <ArrowLeft aria-hidden className="size-4" /> Back
          </button>
        </section>
      </div>
    </article>
  );
}

/* ── Live Spec: a console readout of the plan (Version 2) ── */

/** A short plan code from the real data: "VPS-S-2GB", "VPS-D-8GB", "WEB-BAS-5GB". */
export function planCode(plan: Plan) {
  const gb = (key: string) => plan.specs.find((s) => s.key === key)?.amount ?? 0;
  if (plan.product === "hosting") return `WEB-${plan.tier.split(" ")[1].slice(0, 3).toUpperCase()}-${gb("storage")}GB`;
  return `VPS-${plan.product === "shared" ? "S" : "D"}-${gb("memory")}GB`;
}

/** Where each bar was last, per range, so a new card starts there and moves to its own value. */
const lastShare = new Map<string, number>();

function Meter({ plan, index, range }: { plan: Plan; index: number; range: Plan[] }) {
  const s = plan.specs[index];
  const key = `${plan.product}-${s.key}`;
  const target = Math.max(0.04, share(s.amount, range.map((p) => p.specs[index].amount)));
  const [shown, setShown] = useState(() => lastShare.get(key) ?? 0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(target));
    lastShare.set(key, target);
    return () => cancelAnimationFrame(id);
  }, [key, target]);
  const Icon = specIcons[s.key];
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5">
      <dt className="flex items-center gap-1.5 text-sm text-muted-foreground"><Icon aria-hidden className="size-4 text-primary" />{s.label}</dt>
      <dd className="contents">
        <span className="font-mono text-sm font-bold text-foreground">{s.value}</span>
        <span aria-hidden className="col-span-2 h-1.5 overflow-hidden rounded-full bg-accent">
          <span style={{ transform: `scaleX(${shown})` }} className="block h-full origin-left rounded-full bg-primary transition-transform duration-500 ease-out" />
        </span>
      </dd>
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
  const panel = "rounded-lg border border-border bg-background/60 p-4";
  return (
    <article
      data-popular={plan.popular || undefined}
      data-card="spec"
      className={cn(
        shell(plan, className),
        "gap-4 rounded-xl bg-card",
      )}
    >
      {/* Faint console grid, fading out toward the bottom of the card. */}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(var(--grid-line)_1px,transparent_1px),linear-gradient(90deg,var(--grid-line)_1px,transparent_1px)] bg-size-[32px_32px] [--grid-line:color-mix(in_oklab,var(--foreground)_6%,transparent)] mask-b-from-10% mask-b-to-70%" />
      <div className="relative flex items-center justify-between gap-3">
        <p className="rounded-md border border-border bg-background px-2 py-1 font-mono text-xs font-semibold tracking-wide text-muted-foreground">{planCode(plan)}</p>
        {plan.popular && <Popular className="mx-0 md:static" />}
      </div>
      <Heading plan={plan} H={H} className="[&>span]:size-14 [&>span_svg]:size-7" />
      <div className={panel}>
        <PriceLine plan={plan} className="flex-nowrap [&_.text-3xl]:font-mono [&_.text-3xl]:text-[28px] lg:[&_.text-3xl]:text-[30px]" />
      </div>
      <dl className={cn(panel, "grid gap-3")}>
        {plan.specs.map((s, i) => <Meter key={s.key} plan={plan} index={i} range={range} />)}
      </dl>
      <div className="min-h-[72px]">
        {smaller ? (
          <>
            <p className="font-mono text-xs text-muted-foreground">vs {smaller.label}</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {diff.map((d) => <li key={d} className="page-in rounded-md border border-border bg-success-tint px-2.5 py-1 font-mono text-sm font-semibold text-foreground">{d}</li>)}
            </ul>
          </>
        ) : (
          <p className="inline-block rounded-md border border-border bg-success-tint px-2.5 py-1 font-mono text-sm font-semibold text-foreground">Starter plan</p>
        )}
      </div>
      <div className="grow border-t border-border pt-2">
        <Sub className="font-heading">
          <button type="button" aria-expanded={open} aria-controls={`${id}-list`} onClick={() => setOpen((o) => !o)} className="flex min-h-11 w-full items-center justify-between gap-3 text-left font-bold text-foreground">
            What&apos;s included <span className="font-mono text-sm font-normal text-muted-foreground">{plan.included.length} items</span>
            <ChevronDown aria-hidden className={cn("ml-auto size-5 transition-transform duration-200", open && "rotate-180")} />
          </button>
        </Sub>
        {/* Opens at once and fades in: only opacity and transform animate. */}
        <div id={`${id}-list`} hidden={!open}>{open && <Included plan={plan} className="page-in pt-2 pb-3" />}</div>
      </div>
      {/* On phones the button stays at the bottom of the screen while the card scrolls by. */}
      <div className="z-10 mt-auto max-md:sticky max-md:bottom-3">
        <GetStarted plan={plan} arrow className="shadow-raised md:shadow-none" />
      </div>
    </article>
  );
}

/** ADN's pricing card, in the design of the version it is in (or the one given by `variant`). */
export function PricingCard({ variant, ...props }: CardProps & { variant?: CardVariant }) {
  const fromVersion = useContext(VariantContext);
  const design = variant ?? fromVersion;
  if (design === "flip") return <FlipCard {...props} />;
  if (design === "spec") return <SpecCard {...props} />;
  if (design === "classic") return <ClassicCard {...props} />;
  return <StandardCard {...props} />;
}
