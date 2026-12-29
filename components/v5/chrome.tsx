"use client";

import Link from "next/link";
import { cta } from "@/components/shared/cta";
import { Lockup } from "@/components/shared/lockup";
import { MobileNav } from "@/components/shared/mobile-nav";
import { useActiveNav } from "@/components/shared/use-active-nav";
import { contact, links, offices } from "@/lib/data/contact";
import { versionHref } from "@/lib/version";

/** Always sticky. Compact where the chapter line sits under it on the story (touch screens and small windows). */
export function Header() {
  const nav = useActiveNav("v5").slice(1);
  return (
    <header data-sticky-header className="sticky top-0 z-40 bg-background">
      <div className="mx-auto flex h-14 sb:h-18 max-w-[1320px] items-center gap-6 px-5 lg:px-10">
        <Link href={versionHref("v5")} className="mr-auto flex min-h-11 items-center"><Lockup /><span className="sr-only"> home</span></Link>
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex gap-1">
            {nav.map((n) => <li key={n.href}><Link href={n.href} aria-current={n.active ? "page" : undefined} className="flex min-h-11 items-center rounded-full px-4 font-medium text-ink-body transition-colors hover:bg-muted hover:text-foreground aria-[current]:bg-accent aria-[current]:font-semibold aria-[current]:text-accent-foreground">{n.label}</Link></li>)}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <a href={links.login} className={cta("text", "hidden px-3 text-foreground xl:inline-flex")}>Login</a>
          <a href={links.order} className={cta("solid", "hidden rounded-full sm:inline-flex")}>Get Started</a>
          <MobileNav version="v5" className="rounded-full" />
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const nav = useActiveNav("v5");
  return (
    <footer className="dark bg-teal-900 text-foreground scheme-dark">
      <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-24 lg:px-10 lg:pt-20 lg:pb-8">
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="font-heading text-3xl font-semibold text-balance sm:text-4xl">Stuck on a chapter? Call us.</h2>
            <a href={contact.hotline.href} className="mt-4 inline-flex min-h-11 items-center font-heading text-4xl font-bold tracking-tight text-primary underline-offset-8 hover:underline sm:text-6xl">{contact.hotline.label}</a>
            <p className="mt-4 flex flex-wrap gap-x-6">{[contact.mobile, contact.email].map((c) => <a key={c.href} href={c.href} className="inline-flex min-h-11 items-center hover:text-primary">{c.label}</a>)}</p>
          </div>
          <div className="grid content-start gap-8 text-foreground/85 sm:grid-cols-2">
            {offices.map((o) => <address key={o.name} className="text-[15px] not-italic"><span className="mb-1 block font-semibold text-foreground">{o.name}</span>{o.address}</address>)}
            <nav aria-label="Footer" className="sm:col-span-2"><ul className="flex flex-wrap gap-x-6">{nav.map((n) => <li key={n.href}><Link href={n.href} className="inline-flex min-h-11 min-w-11 items-center hover:text-primary">{n.label}</Link></li>)}</ul></nav>
          </div>
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-x-6 border-t border-border pt-4 text-sm text-foreground/80 lg:pr-64">
          <Link href={versionHref("v5")} className="inline-flex min-h-11 items-center"><Lockup /><span className="sr-only"> home</span></Link>
          <p className="mr-auto">© 2026 ADN DigiNet</p>
          {[["Privacy", links.privacy], ["Refund Policy", links.refund], ["Terms", links.terms]].map(([l, h]) => <a key={l} href={h} className="inline-flex min-h-11 items-center hover:text-foreground">{l}</a>)}
        </div>
      </div>
    </footer>
  );
}
