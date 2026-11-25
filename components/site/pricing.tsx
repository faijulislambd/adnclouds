"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDownUp,
  ArrowRight,
  Check,
  ChevronDown,
  Cpu,
  HardDrive,
  Info,
  MemoryStick,
  Phone,
  Sparkles,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SectionHeader } from "@/components/site/primitives";
import { dedicatedVpsPlans, sharedVpsPlans, webHostingPlans, type VpsPlan, type WebHostingPlan } from "@/lib/content/plans";
import { contact } from "@/lib/content/site";
import { cn } from "@/lib/utils";

export type PlansTab = "web" | "vps";
export type VpsTab = "shared" | "dedicated";
export const PLANS_EVENT = "adn:plans";

/** Other sections call this to switch the pricing tabs and scroll to them. */
export function openPlans(tab: PlansTab, vps?: VpsTab) {
  window.dispatchEvent(new CustomEvent(PLANS_EVENT, { detail: { tab, vps } }));
  document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function Pricing() {
  const [tab, setTab] = useState<PlansTab>("web");
  const [vps, setVps] = useState<VpsTab>("shared");

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ tab: PlansTab; vps?: VpsTab }>).detail;
      setTab(d.tab);
      if (d.vps) setVps(d.vps);
    };
    window.addEventListener(PLANS_EVENT, on);
    return () => window.removeEventListener(PLANS_EVENT, on);
  }, []);

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="section-pad scroll-mt-16 bg-surface-mint">
      <div className="container-site">
        <SectionHeader
          id="pricing-title"
          align="center"
          eyebrow="Pricing"
          title="Choose the Right Hosting for Your Needs"
          lead="Transparent pricing in BDT. No set-up fees."
        />

        <Tabs value={tab} onValueChange={(v) => setTab(v as PlansTab)} className="mt-10 items-center gap-10">
          <TabsList className="sticky top-[72px] z-20 h-auto! w-full max-w-sm rounded-xl border border-border bg-white p-1 shadow-sm sm:top-20 lg:static lg:shadow-none">
            <PillTrigger value="web" active={tab === "web"}>Web Hosting</PillTrigger>
            <PillTrigger value="vps" active={tab === "vps"}>Cloud VPS</PillTrigger>
          </TabsList>

          <TabsContent value="web" className="w-full">
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {webHostingPlans.map((p, i) => (
                <WebPlanCard key={p.id} plan={p} index={i} />
              ))}
              <EnterpriseCard />
            </div>
          </TabsContent>

          <TabsContent value="vps" className="w-full">
            <Tabs value={vps} onValueChange={(v) => setVps(v as VpsTab)} className="items-center gap-8">
              <TabsList variant="line" className="h-auto! gap-6 border-b border-border">
                <TabsTrigger value="shared" className="h-11 px-1 font-heading text-[15px] font-semibold after:bg-brand-green!">
                  Shared
                </TabsTrigger>
                <TabsTrigger value="dedicated" className="h-11 px-1 font-heading text-[15px] font-semibold after:bg-brand-green!">
                  Dedicated
                </TabsTrigger>
              </TabsList>

              <TabsContent value="shared" className="w-full">
                <p className="mx-auto mb-8 max-w-2xl text-center text-ink-body">
                  Shared Hosting offers flexible, cost-effective solutions with reliable performance and easy management
                  for your business needs.
                </p>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                  {sharedVpsPlans.map((p, i) => (
                    <VpsCard key={p.id} plan={p} cpuLabel="Shared CPU" index={i} />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="dedicated" className="w-full">
                <p className="mx-auto mb-8 max-w-2xl text-center text-ink-body">
                  Cloud VPS Dedicated offers high-performance resources, full control, and unmatched scalability for
                  your business.
                </p>
                {/* Featured: first four on desktop; all seven as cards on mobile */}
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  {dedicatedVpsPlans.map((p, i) => (
                    <VpsCard key={p.id} plan={p} cpuLabel="Processor Core" index={i} className={i > 3 ? "md:hidden" : undefined} />
                  ))}
                </div>
                <DedicatedTable />
              </TabsContent>
            </Tabs>
            <p className="mt-8 flex items-start justify-center gap-2 text-center text-sm text-muted-foreground">
              <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
              Prices in BDT, billed monthly. Add-ons can be added from the cart after choosing a package.
            </p>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}

function PillTrigger({ value, active, children }: { value: string; active: boolean; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <TabsTrigger
      value={value}
      className="relative h-11 flex-1 rounded-lg font-heading text-[15px] font-semibold text-ink-body data-active:bg-transparent! data-active:text-white! data-active:shadow-none!"
    >
      {active && (
        <motion.span
          layoutId="plans-pill"
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
          className="absolute inset-0 rounded-lg bg-teal-900"
          aria-hidden
        />
      )}
      <span className="relative">{children}</span>
    </TabsTrigger>
  );
}

function PopularBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-brand-green-strong px-2.5 py-1 font-heading text-xs font-semibold text-white">
      <Sparkles aria-hidden className="size-3.5" /> Popular
    </span>
  );
}

function CardShell({
  popular,
  index,
  className,
  children,
}: {
  popular?: boolean;
  index: number;
  className?: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.article
      initial={{ opacity: 0, y: reduce ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: reduce ? 0 : Math.min(index, 5) * 0.04, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "relative flex flex-col rounded-2xl bg-white p-6 transition-shadow lg:p-7",
        popular
          ? "order-first border-2 border-primary shadow-raised md:order-none"
          : "border border-border hover:shadow-raised",
        className,
      )}
    >
      {popular && <span aria-hidden className="absolute inset-x-7 -top-0.5 h-1 rounded-b-full bg-brand-green" />}
      {children}
    </motion.article>
  );
}

function Price({ price, period }: { price: string; period: string }) {
  return (
    <p className="mt-5 flex items-baseline gap-1.5">
      <span className="text-price text-ink tabular-nums">{price}</span>
      <span className="text-base text-muted-foreground">/{period}</span>
    </p>
  );
}

function WebPlanCard({ plan, index }: { plan: WebHostingPlan; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <CardShell popular={plan.popular} index={index}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-h3">{plan.name}</h3>
        {plan.popular && <PopularBadge />}
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
      <p className="mt-5 flex items-center gap-2 font-heading text-[15px] font-semibold text-teal-900">
        <HardDrive aria-hidden className="size-5 text-brand-green-strong" /> {plan.storage}
      </p>
      <Price price={plan.price!} period={plan.period} />
      <a
        href={plan.href!}
        className={cn(buttonVariants({ variant: plan.popular ? "default" : "outline" }), "mt-6 w-full")}
      >
        Get Started <span className="sr-only">with {plan.name}</span>
      </a>
      <div className="mt-6 border-t border-border pt-5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex w-full items-center justify-between font-heading text-sm font-semibold text-teal-900 md:pointer-events-none"
        >
          What&apos;s included
          <ChevronDown aria-hidden className={cn("size-5 transition-transform md:hidden", open && "rotate-180")} />
        </button>
        <ul className={cn("mt-4 space-y-2.5", !open && "hidden md:block")}>
          {plan.features.map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-sm text-ink-body">
              <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-green-strong" /> {f}
            </li>
          ))}
        </ul>
      </div>
    </CardShell>
  );
}

function EnterpriseCard() {
  return (
    <article className="flex flex-col rounded-2xl border border-dashed border-border-strong/50 bg-surface-mint/60 p-6 lg:p-7">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-h3">Hosting Enterprise</h3>
        <span className="rounded-full bg-white px-2.5 py-1 font-heading text-xs font-semibold text-teal-900">Custom</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Tailored resources for larger workloads</p>
      <p className="mt-5 text-ink-body">
        Need more than Hosting Business? Our team will size a plan around your traffic, storage and security needs.
      </p>
      <a href={contact.hotline.href} className={cn(buttonVariants({ variant: "outline" }), "mt-6 w-full")}>
        <Phone aria-hidden data-icon="inline-start" /> Contact Sales
      </a>
      <p className="mt-4 text-center text-sm text-muted-foreground">{contact.hotline.label}</p>
    </article>
  );
}

function SpecRow({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border py-2.5 last:border-b-0">
      <dt className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon aria-hidden className="size-4 text-brand-green-strong" />
        {hint ? (
          <Tooltip>
            <TooltipTrigger className="cursor-help underline decoration-dotted underline-offset-4">{label}</TooltipTrigger>
            <TooltipContent className="max-w-56">{hint}</TooltipContent>
          </Tooltip>
        ) : (
          label
        )}
      </dt>
      <dd className="font-heading text-[15px] font-semibold text-ink tabular-nums">{value}</dd>
    </div>
  );
}

function VpsCard({
  plan,
  cpuLabel,
  index,
  className,
}: {
  plan: VpsPlan;
  cpuLabel: "Shared CPU" | "Processor Core";
  index: number;
  className?: string;
}) {
  return (
    <CardShell popular={plan.popular} index={index} className={cn("p-5! lg:p-6!", className)}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-heading text-lg font-semibold text-ink">{plan.name}</h3>
          <p className="text-sm text-muted-foreground">{plan.tier}</p>
        </div>
        {plan.popular && <PopularBadge />}
      </div>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-1">
        <span className="font-heading text-[28px] leading-9 font-bold text-ink tabular-nums">{plan.price}</span>
        <span className="text-sm text-muted-foreground">/monthly</span>
      </p>
      <dl className="mt-4 border-t border-border pt-1">
        <SpecRow icon={MemoryStick} label="RAM" value={plan.ram} />
        <SpecRow
          icon={Cpu}
          label={cpuLabel}
          value={plan.cpu}
          hint={
            cpuLabel === "Processor Core"
              ? "A physical CPU core reserved exclusively for your hosting needs."
              : "Virtual CPU shared with other servers on the host — cost-effective for growing sites."
          }
        />
        <SpecRow icon={HardDrive} label="Storage" value={plan.storage} />
        <SpecRow icon={ArrowDownUp} label="Bandwidth" value={plan.bandwidth} />
      </dl>
      <a
        href={plan.href}
        className={cn(buttonVariants({ variant: plan.popular ? "default" : "outline" }), "mt-5 w-full")}
      >
        Get Started <span className="sr-only">with {plan.name}</span>
      </a>
    </CardShell>
  );
}

function DedicatedTable() {
  return (
    <div className="mt-10 hidden overflow-hidden rounded-2xl border border-border bg-white md:block">
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <h3 className="font-heading text-lg font-semibold">Compare all Dedicated plans</h3>
        <span className="text-sm text-muted-foreground">7 plans · billed monthly</span>
      </div>
      <div className="overflow-x-auto">
        <Table className="text-[15px]">
          <TableHeader className="bg-surface-mint">
            <TableRow className="hover:bg-transparent">
              {["Plan", "RAM", "Processor Core", "Storage", "Bandwidth", "Price", ""].map((h, i) => (
                <TableHead
                  key={h || i}
                  className={cn("h-12 px-6 font-heading text-sm font-semibold text-teal-900", i >= 5 && "text-right")}
                >
                  {h || <span className="sr-only">Action</span>}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {dedicatedVpsPlans.map((p) => (
              <TableRow key={p.id} className={cn("h-14", p.popular && "bg-success-tint/50")}>
                <TableCell className="px-6">
                  <span className="font-heading font-semibold text-ink">{p.name}</span>
                  <span className="ml-2 text-sm text-muted-foreground">{p.tier}</span>
                </TableCell>
                <TableCell className="px-6 tabular-nums">{p.ram}</TableCell>
                <TableCell className="px-6 tabular-nums">{p.cpu}</TableCell>
                <TableCell className="px-6 tabular-nums">{p.storage}</TableCell>
                <TableCell className="px-6 tabular-nums">{p.bandwidth}</TableCell>
                <TableCell className="px-6 text-right font-heading font-semibold text-ink tabular-nums">
                  {p.price} <span className="font-sans text-sm font-normal text-muted-foreground">/monthly</span>
                </TableCell>
                <TableCell className="px-6 text-right">
                  <a href={p.href} className={buttonVariants({ variant: "link", size: "sm" })}>
                    Get Started <ArrowRight aria-hidden className="size-4" />
                    <span className="sr-only"> with {p.name}</span>
                  </a>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
