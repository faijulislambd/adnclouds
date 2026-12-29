"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { cta } from "@/components/shared/cta";
import { Lockup } from "@/components/shared/lockup";
import { MobileNav } from "@/components/shared/mobile-nav";
import { useActiveNav } from "@/components/shared/use-active-nav";
import { contact, links, offices } from "@/lib/data/contact";
import { versionHref } from "@/lib/version";

export function Header() {
  const nav = useActiveNav("v1").slice(1);
  const reduce = useReducedMotion();
  return (
    <header data-sticky-header className="fixed inset-x-0 top-3 z-40 px-3 lg:top-5">
      <div className="mx-auto flex h-15 max-w-[1080px] items-center justify-between gap-3 rounded-full border border-border bg-background/95 pr-2 pl-5 shadow-raised">
        <Link href={versionHref("v1")} className="flex min-h-11 items-center rounded-lg"><Lockup /><span className="sr-only"> home</span></Link>
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={n.active ? "page" : undefined} className="relative flex h-11 items-center rounded-full px-4 text-[15px] font-medium text-ink-body transition-colors hover:text-foreground aria-[current]:text-accent-foreground">
                  {n.active && <motion.span layoutId="v1-nav" aria-hidden className="absolute inset-0 rounded-full bg-accent" transition={{ duration: reduce ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }} />}
                  <span className="relative">{n.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1">
          <a href={links.login} className="hidden h-11 items-center rounded-full px-4 font-heading text-[15px] font-semibold text-foreground hover:text-primary lg:flex">Login</a>
          <a href={links.order} className={cta("solid", "hidden rounded-full sm:inline-flex")}>Get Started</a>
          <MobileNav version="v1" className="rounded-full" />
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const nav = useActiveNav("v1");
  return (
    <footer className="border-t border-border bg-background">
      <div className="container-site grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.6fr]">
        <div>
          <Link href={versionHref("v1")} className="inline-flex min-h-11 items-center"><Lockup /><span className="sr-only"> home</span></Link>
          <p className="mt-4 max-w-60 text-sm text-ink-body">Cloud hosting, VPS, domains and SSL by ADN DigiNet, Bangladesh.</p>
        </div>
        <nav aria-label="Footer">
          <h2 className="text-sm font-semibold">Pages</h2>
          <ul className="mt-2 text-[15px] text-ink-body">{nav.map((n) => <li key={n.href}><Link href={n.href} className="inline-flex min-h-9 items-center hover:text-primary">{n.label}</Link></li>)}</ul>
        </nav>
        <div>
          <h2 className="text-sm font-semibold">Contact</h2>
          <ul className="mt-2 text-[15px] text-ink-body">{Object.values(contact).map((c) => <li key={c.href}><a href={c.href} className="inline-flex min-h-9 items-center hover:text-primary">{c.label}</a></li>)}</ul>
        </div>
        <div className="grid gap-5 text-sm text-ink-body">
          {offices.map((o) => <address key={o.name} className="not-italic"><h2 className="mb-1 text-sm font-semibold">{o.name}</h2>{o.address}</address>)}
        </div>
      </div>
      <div className="border-t border-border">
        <div className="container-site flex flex-wrap items-center gap-x-6 py-4 pb-20 text-sm text-muted-foreground sm:pb-4">
          <p className="mr-auto">© 2026 ADN DigiNet</p>
          {[["Privacy", links.privacy], ["Refund Policy", links.refund], ["Terms", links.terms]].map(([l, h]) => <a key={l} href={h} className="inline-flex min-h-11 items-center hover:text-foreground">{l}</a>)}
        </div>
      </div>
    </footer>
  );
}
