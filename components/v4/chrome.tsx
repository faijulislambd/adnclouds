"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { CloudCog, Globe, House, LifeBuoy, LockKeyhole, Search, Server, Tags, type LucideIcon } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { Lockup } from "@/components/shared/lockup";
import { MobileNav } from "@/components/shared/mobile-nav";
import { useActiveNav } from "@/components/shared/use-active-nav";
import { contact, links, offices } from "@/lib/data/contact";
import { versionHref } from "@/lib/version";
import { ThemeToggle } from "./theme";

const Palette = dynamic(() => import("./palette"), { ssr: false });
const icons: Record<string, LucideIcon> = { "": House, hosting: CloudCog, vps: Server, domains: Globe, ssl: LockKeyhole, pricing: Tags, support: LifeBuoy };
const noop = () => () => {};

/** Search button plus the Ctrl+K / ⌘K shortcut. The palette's code loads on first use. */
function SearchButton() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const mac = useSyncExternalStore(noop, () => /mac|iphone|ipad/i.test(navigator.platform), () => false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setLoaded(true);
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" onClick={() => { setLoaded(true); setOpen(true); }} className="inline-flex h-11 min-w-11 items-center justify-center gap-3 shrink-0 whitespace-nowrap rounded-md border border-field-border bg-card px-3 text-[15px] max-md:border-transparent text-muted-foreground hover:border-foreground hover:text-foreground md:w-80 md:justify-start">
        <Search aria-hidden className="size-4 shrink-0" />
        <span className="max-md:sr-only">Search plans and answers</span>
        <kbd aria-hidden className="ml-auto hidden rounded border border-border bg-muted px-1.5 font-mono text-xs leading-5 md:block">{mac ? "⌘K" : "Ctrl K"}</kbd>
      </button>
      {loaded && <Palette open={open} onOpenChange={setOpen} />}
    </>
  );
}

/** The control room's fixed side panel. Wide screens only. */
export function Sidebar() {
  const nav = useActiveNav("v4");
  const reduce = useReducedMotion();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[232px] flex-col border-r border-border bg-card xl:flex">
      <Link href={versionHref("v4")} className="flex h-16 items-center border-b border-border px-4"><Lockup className="gap-2.5!" /><span className="sr-only"> home</span></Link>
      <nav aria-label="Primary" data-lenis-prevent className="flex-1 overflow-y-auto p-3">
        <ul className="grid gap-1">
          {nav.map((n) => {
            const Icon = icons[n.slug];
            return (
              <li key={n.href}>
                <Link href={n.href} aria-current={n.active ? "page" : undefined} className="relative flex h-12 items-center gap-3 rounded-md px-3 text-[15px] font-medium text-ink-body transition-colors hover:text-foreground aria-[current]:font-semibold aria-[current]:text-accent-foreground">
                  {n.active && <motion.span layoutId="v4-nav" aria-hidden className="absolute inset-0 rounded-md border-l-4 border-primary bg-accent" transition={{ duration: reduce ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }} />}
                  <Icon aria-hidden className="relative size-5" strokeWidth={1.75} />
                  <span className="relative">{n.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="grid gap-1 border-t border-border p-4 pb-[calc(1rem+var(--bar,0px))] text-sm">
        <span className="text-muted-foreground">Talk to a person</span>
        <a href={contact.hotline.href} className="flex min-h-11 items-center font-mono text-base font-bold text-foreground hover:text-primary">{contact.hotline.label}</a>
      </div>
    </aside>
  );
}

export function Header() {
  return (
    <header data-sticky-header className="sticky top-0 z-30 border-b border-border bg-card">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-0.5 px-3 sm:gap-2 md:px-8">
        <Link href={versionHref("v4")} className="mr-auto flex min-h-11 items-center xl:hidden"><Lockup /><span className="sr-only"> home</span></Link>
        <SearchButton />
        <ThemeToggle className="shrink-0 max-md:border-transparent xl:ml-auto" />
        <a href={links.login} className={cta("outline", "hidden rounded-md xl:inline-flex")}>Login</a>
        <a href={links.order} className={cta("solid", "hidden rounded-md lg:inline-flex")}>Get Started</a>
        <MobileNav version="v4" className="shrink-0 rounded-md lg:inline-flex xl:hidden" />
      </div>
    </header>
  );
}

export function Footer() {
  const nav = useActiveNav("v4");
  return (
    <footer className="border-t border-border bg-card pb-[var(--bar,0px)]">
      <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1.2fr_1.2fr]">
          <div>
            <Link href={versionHref("v4")} className="inline-flex min-h-11 items-center"><Lockup /><span className="sr-only"> home</span></Link>
            {Object.values(contact).map((c) => <a key={c.href} href={c.href} className="flex min-h-9 w-fit items-center text-[15px] text-ink-body hover:text-primary">{c.label}</a>)}
          </div>
          <nav aria-label="Footer"><ul className="columns-2 text-[15px] text-ink-body lg:columns-1">{nav.map((n) => <li key={n.href}><Link href={n.href} className="inline-flex min-h-9 items-center hover:text-primary">{n.label}</Link></li>)}</ul></nav>
          {offices.map((o) => <address key={o.name} className="text-sm text-ink-body not-italic"><h2 className="mb-1 text-sm font-semibold">{o.name}</h2>{o.address}</address>)}
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 border-t border-border pt-3 pb-14 text-sm text-muted-foreground sm:pr-56 sm:pb-0">
          <p className="mr-auto">© 2026 ADN DigiNet</p>
          {[["Privacy", links.privacy], ["Refund Policy", links.refund], ["Terms", links.terms]].map(([l, h]) => <a key={l} href={h} className="inline-flex min-h-11 items-center hover:text-foreground">{l}</a>)}
        </div>
      </div>
    </footer>
  );
}
