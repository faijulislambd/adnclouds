"use client";

import Link from "next/link";
import { cta } from "@/components/shared/cta";
import { Lockup } from "@/components/shared/lockup";
import { MobileNav } from "@/components/shared/mobile-nav";
import { useActiveNav } from "@/components/shared/use-active-nav";
import { contact, links, offices } from "@/lib/data/contact";
import { versionHref } from "@/lib/version";

/** Lies over the top of every page, so the first picture starts at the edge of the window. */
export function Header() {
  const nav = useActiveNav("v6").slice(1);
  return (
    <header data-sticky-header className="fixed inset-x-0 top-0 z-40 bg-background/92 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-[1360px] items-center gap-6 px-5 md:px-8">
        <Link href={versionHref("v6")} className="mr-auto flex min-h-11 items-center"><Lockup /><span className="sr-only"> home</span></Link>
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex gap-1">
            {nav.map((n) => <li key={n.href}><Link href={n.href} aria-current={n.active ? "page" : undefined} className="flex min-h-11 items-center rounded-xl px-3.5 text-[15px] font-medium text-ink-body transition-colors hover:bg-accent hover:text-accent-foreground aria-[current]:bg-accent aria-[current]:font-semibold aria-[current]:text-accent-foreground">{n.label}</Link></li>)}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <a href={links.login} className={cta("text", "hidden px-3 text-foreground xl:inline-flex")}>Login</a>
          <a href={links.order} className={cta("solid", "hidden rounded-xl sm:inline-flex")}>Get Started</a>
          <MobileNav version="v6" className="rounded-xl" />
        </div>
      </div>
    </header>
  );
}

/** Light on purpose: this version has no dark sections. */
export function Footer() {
  const nav = useActiveNav("v6");
  return (
    <footer className="bg-accent text-accent-foreground">
      <div className="mx-auto max-w-[1360px] px-5 pt-14 pb-24 md:px-8 lg:pt-20 lg:pb-8">
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-5xl">Questions? We pick up.</h2>
            <a href={contact.hotline.href} className="mt-3 inline-flex min-h-11 items-center font-mono text-3xl font-bold underline-offset-8 hover:underline sm:text-4xl">{contact.hotline.label}</a>
            <p className="mt-2 flex flex-wrap gap-x-6">{[contact.mobile, contact.email].map((c) => <a key={c.href} href={c.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{c.label}</a>)}</p>
          </div>
          <div className="grid content-start gap-6 sm:grid-cols-2">
            {offices.map((o) => <address key={o.name} className="text-[15px] not-italic"><span className="mb-1 block font-semibold">{o.name}</span>{o.address}</address>)}
            <nav aria-label="Footer" className="sm:col-span-2"><ul className="flex flex-wrap gap-x-6">{nav.map((n) => <li key={n.href}><Link href={n.href} className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:underline">{n.label}</Link></li>)}</ul></nav>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 border-t border-accent-foreground/20 pt-4 text-sm lg:pr-80">
          <p className="mr-auto min-h-6">© 2026 ADN DigiNet</p>
          {[["Privacy", links.privacy], ["Refund Policy", links.refund], ["Terms", links.terms]].map(([l, h]) => <a key={l} href={h} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{l}</a>)}
        </div>
      </div>
    </footer>
  );
}
