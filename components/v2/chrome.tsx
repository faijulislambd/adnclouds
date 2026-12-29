"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { cta } from "@/components/shared/cta";
import { Lockup } from "@/components/shared/lockup";
import { MobileNav } from "@/components/shared/mobile-nav";
import { ThemeToggle } from "@/components/shared/version-theme";
import { useActiveNav } from "@/components/shared/use-active-nav";
import { contact, links, offices } from "@/lib/data/contact";
import { versionHref } from "@/lib/version";

export function Header() {
  const nav = useActiveNav("v2").slice(1);
  const reduce = useReducedMotion();
  return (
    <header data-sticky-header className="fixed inset-x-0 top-0 z-40 border-b border-border bg-background/95">
      <div className="container-site flex h-16 items-center gap-8">
        <Link href={versionHref("v2")} className="flex min-h-11 items-center"><Lockup /><span className="sr-only"> home</span></Link>
        <nav aria-label="Primary" className="hidden h-full lg:block">
          <ul className="flex h-full">
            {nav.map((n) => (
              <li key={n.href} className="h-full">
                <Link href={n.href} aria-current={n.active ? "page" : undefined} className="relative flex h-full items-center px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-offset-[-4px] aria-[current]:text-foreground">
                  {n.label}
                  {n.active && <motion.span layoutId="v2-nav" aria-hidden className="absolute inset-x-3.5 -bottom-px h-0.5 bg-primary" transition={{ duration: reduce ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }} />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <a href={contact.hotline.href} className="hidden min-h-11 items-center px-2 font-mono text-sm text-muted-foreground hover:text-foreground xl:flex">{contact.hotline.label}</a>
          <a href={links.login} className={cta("outline", "hidden rounded-md lg:inline-flex")}>Login</a>
          <a href={links.order} className={cta("solid", "hidden rounded-md sm:inline-flex")}>Get Started</a>
          <ThemeToggle />
          <MobileNav version="v2" className="rounded-md" />
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const nav = useActiveNav("v2");
  return (
    <footer className="border-t border-border bg-muted">
      <div className="container-site py-14">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <Link href={versionHref("v2")} className="inline-flex min-h-11 items-center"><Lockup /><span className="sr-only"> home</span></Link>
          <nav aria-label="Footer"><ul className="flex flex-wrap gap-x-6">{nav.map((n) => <li key={n.href}><Link href={n.href} className="inline-flex min-h-11 items-center text-[15px] text-muted-foreground hover:text-foreground">{n.label}</Link></li>)}</ul></nav>
        </div>
        <div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-border bg-border text-sm text-muted-foreground md:grid-cols-3">
          <div className="bg-card p-5"><h2 className="mb-1 text-sm font-semibold">Contact</h2>{Object.values(contact).map((c) => <a key={c.href} href={c.href} className="flex min-h-8 items-center font-mono hover:text-foreground">{c.label}</a>)}</div>
          {offices.map((o) => <address key={o.name} className="bg-card p-5 not-italic"><h2 className="mb-2 text-sm font-semibold">{o.name}</h2>{o.address}</address>)}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 pb-12 text-sm text-muted-foreground sm:pb-0">
          <p className="mr-auto">© 2026 ADN DigiNet</p>
          {[["Privacy", links.privacy], ["Refund Policy", links.refund], ["Terms", links.terms]].map(([l, h]) => <a key={l} href={h} className="inline-flex min-h-11 items-center hover:text-foreground">{l}</a>)}
        </div>
      </div>
    </footer>
  );
}
