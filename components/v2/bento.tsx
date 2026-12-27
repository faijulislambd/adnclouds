"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { ArrowUpRight, LayoutDashboard, Phone } from "lucide-react";
import { FloatingImage } from "@/components/shared/floating-image";
import { Price } from "@/components/shared/price";
import { contact } from "@/lib/data/contact";
import { defaultTlds, securityLayers } from "@/lib/data/features";
import { dedicatedPlans, hostingPlans, hostingTiers, sharedPlans } from "@/lib/data/plans";
import { cn } from "@/lib/utils";
import { Glow } from "./glow";
import { versionHref } from "@/lib/version";

const pad = "flex h-full flex-col p-6";
const linkClass = cn(pad, "group focus-visible:outline-offset-[-3px]");

/** Right-hand picture on wide tiles. Text beside it is capped at about 60% width. */
const side = "absolute! right-3 bottom-2 w-[124px] sm:right-8 sm:w-[180px]";

function Title({ children, link }: { children: React.ReactNode; link?: boolean }) {
  return (
    <h3 className="flex items-start justify-between gap-3 text-lg font-semibold">
      {children}
      {link && <ArrowUpRight aria-hidden className="size-5 shrink-0 text-primary transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
    </h3>
  );
}

export function Bento() {
  const reduce = useReducedMotion();
  const item: Variants = { hidden: { opacity: 0, y: reduce ? 0 : 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } } };
  const Tile = ({ className, children }: { className?: string; children: React.ReactNode }) => <motion.li variants={item} className={className}><Glow>{children}</Glow></motion.li>;
  return (
    <motion.ul initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} variants={{ show: { transition: { staggerChildren: 0.05 } } }} className="grid gap-3 sm:grid-cols-2 lg:auto-rows-[minmax(210px,auto)] lg:grid-cols-4">
      {Tile({
        className: "sm:col-span-2 lg:row-span-2",
        children: (
          <Link href={versionHref("v2", "/hosting")} className={linkClass}>
            <Title link>Web Hosting</Title>
            <p className="mt-1 max-w-[55%] text-muted-foreground">Ten yearly plans in four tiers.</p>
            <FloatingImage name="hosting" parallax={16} sizes="150px" className="absolute! top-1 right-12 w-[112px] sm:w-[150px]" />
            <ul className="mt-10 sm:mt-16 lg:mt-auto">
              {hostingTiers.map((t) => {
                const plans = hostingPlans.filter((p) => p.tier === t);
                return (
                  <li key={t} className="grid min-h-15 grid-cols-[1fr_auto] items-center gap-x-4 border-t border-border py-2">
                    <span><span className="block font-medium text-foreground">{t}</span><span className="block text-sm text-muted-foreground">{plans[0].specs[0].amount} to {plans.at(-1)!.specs[0].amount} GB SSD</span></span>
                    <span className="text-sm text-muted-foreground">from <Price value={plans[0].price} className="text-lg text-foreground" /></span>
                  </li>
                );
              })}
            </ul>
          </Link>
        ),
      })}
      {Tile({ children: <div className={pad}><h3 className="font-sans text-sm font-medium text-muted-foreground!">Uptime guarantee by SLA</h3><p className="mt-auto pt-6 font-mono text-5xl font-bold tracking-tighter text-foreground">99.9%</p></div> })}
      {Tile({ children: <div className={pad}><h3 className="font-sans text-sm font-medium text-muted-foreground!">Set-up fee on every plan</h3><p className="mt-auto pt-6"><Price value="৳0" className="text-6xl text-primary" /></p></div> })}
      {Tile({
        className: "sm:col-span-2",
        children: (
          <Link href={versionHref("v2", "/domains")} className={linkClass}>
            <Title link>Domains</Title>
            <p className="mt-1 max-w-[58%] text-muted-foreground">Register, transfer or renew with local support.</p>
            <FloatingImage name="domains" parallax={16} sizes="190px" className={side} />
            <p aria-hidden className="mt-auto flex max-w-[62%] flex-wrap gap-2 pt-6 font-mono text-lg font-medium text-foreground">{defaultTlds.map((t) => <span key={t} className="rounded-md border border-border bg-background px-2.5 py-1 text-base">{t}</span>)}</p>
          </Link>
        ),
      })}
      {Tile({
        className: "sm:col-span-2",
        children: (
          <Link href={versionHref("v2", "/vps")} className={linkClass}>
            <Title link>Cloud VPS</Title>
            <p className="mt-1 max-w-[58%] text-muted-foreground">Ubuntu, CentOS or Debian, with shared or reserved CPU.</p>
            <FloatingImage name="vps-chip" parallax={16} sizes="190px" className={side} />
            <div className="mt-auto flex max-w-[62%] flex-wrap gap-x-8 gap-y-2 pt-6 text-sm text-muted-foreground">
              <p>Shared from<Price value={sharedPlans[0].price} className="block text-2xl text-foreground" /></p>
              <p>Dedicated from<Price value={dedicatedPlans[0].price} className="block text-2xl text-foreground" /></p>
            </div>
          </Link>
        ),
      })}
      {Tile({
        className: "lg:row-span-2",
        children: (
          <div className={pad}>
            <Title>Security layers</Title>
            <FloatingImage name="security-layers" parallax={12} sizes="120px" className="mx-auto w-[112px]" />
            <ol className="mt-2 flex flex-1 flex-col">
              {securityLayers.map((l) => (
                <li key={l.id} className="flex-1 border-t border-border py-2">
                  <span className="font-medium text-foreground">{l.name}</span>
                  <span className="mt-0.5 block text-sm leading-5 text-muted-foreground">{l.items.join(", ")}</span>
                </li>
              ))}
            </ol>
          </div>
        ),
      })}
      {Tile({ children: <Link href={versionHref("v2", "/ssl")} className={linkClass}><Title link>SSL</Title><p className="mt-1 text-muted-foreground">Sectigo and DigiCert, installed free.</p><FloatingImage name="ssl-shield" parallax={10} sizes="104px" className="mt-auto ml-auto w-[96px]" /></Link> })}
      {Tile({
        className: "sm:col-span-2",
        children: (
          <a href={contact.hotline.href} className={linkClass}>
            <Title link>Talk to a real person</Title>
            <p className="mt-1 max-w-[58%] text-muted-foreground">Our support team in Bangladesh can size a plan with you.</p>
            <FloatingImage name="support-headset" parallax={16} sizes="170px" className={cn(side, "top-9 bottom-auto w-[104px] sm:top-auto sm:bottom-2 sm:w-[160px]")} />
            <p className="mt-auto flex items-center gap-3 pt-6 font-mono text-xl font-bold whitespace-nowrap text-primary sm:text-2xl"><Phone aria-hidden className="size-6" /> {contact.hotline.label}</p>
          </a>
        ),
      })}
      {Tile({ children: <div className={pad}><Title>cPanel</Title><p className="mt-1 text-muted-foreground">Email, files and apps from a single dashboard.</p><LayoutDashboard aria-hidden className="mt-auto size-10 text-primary" strokeWidth={1.5} /></div> })}
    </motion.ul>
  );
}
