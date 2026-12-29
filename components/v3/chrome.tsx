"use client";

import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { cta } from "@/components/shared/cta";
import { Lockup } from "@/components/shared/lockup";
import { MobileNav } from "@/components/shared/mobile-nav";
import { useActiveNav } from "@/components/shared/use-active-nav";
import { Floats } from "./floats";
import { contact, links, offices } from "@/lib/data/contact";
import { versionHref } from "@/lib/version";

export function Header() {
  const nav = useActiveNav("v3").slice(1);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const backdrop = useTransform(scrollY, [0, 80], [0, 1]);
  return (
    <header data-sticky-header className="dark fixed inset-x-0 top-0 z-40 scheme-dark">
      <motion.div aria-hidden style={{ opacity: backdrop }} className="absolute inset-0 bg-background" />
      <div className="relative flex h-18 items-center justify-between gap-6 px-5 lg:px-10">
        <Link href={versionHref("v3")} className="flex min-h-11 items-center"><Lockup /><span className="sr-only"> home</span></Link>
        <nav aria-label="Primary" className="ml-auto hidden lg:block">
          <ul className="flex gap-7">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={n.active ? "page" : undefined} className="relative flex min-h-11 min-w-11 items-center justify-center font-heading text-base font-medium text-foreground/85 transition-colors hover:text-primary aria-[current]:text-primary">
                  {n.label}
                  {n.active && <motion.span layoutId="v3-nav" aria-hidden className="absolute -bottom-0.5 size-1.5 rounded-full bg-primary" transition={{ duration: reduce ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }} />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1 lg:gap-5">
          <a href={links.login} className="hidden min-h-11 min-w-11 items-center justify-center font-heading text-base font-medium text-foreground/85 hover:text-primary lg:flex">Login</a>
          <a href={links.order} className={cta("solid", "hidden rounded-none sm:inline-flex")}>Get Started</a>
          <MobileNav version="v3" dark className="rounded-none" />
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const nav = useActiveNav("v3");
  return (
    <footer className="dark relative overflow-hidden bg-background text-foreground scheme-dark">
      <div className="absolute inset-x-0 top-0 h-[460px]">
        <Floats items={[
          { name: "float-server", className: "top-[80px] right-[7%] w-[150px]", parallax: 40 },
          { name: "float-hex", className: "top-[20px] right-[27%] w-[64px]", parallax: 16 },
          { name: "float-ring", className: "top-[215px] right-[21%] w-[54px]", parallax: 28 },
        ]} />
      </div>
      <div className="container-site relative pt-16 pb-24 sm:pb-10 lg:pt-28">
        <h2 className="max-w-4xl font-heading text-[40px] leading-[1.08] font-bold tracking-tight text-balance sm:text-6xl">Tell us what you are building.</h2>
        <p className="mt-8"><a href={contact.hotline.href} className="inline-flex min-h-11 items-center font-mono text-3xl font-bold text-primary underline-offset-8 hover:underline sm:text-5xl">{contact.hotline.label}</a></p>
        <div className="mt-16 grid gap-10 border-t border-border pt-8 text-[15px] text-foreground/80 md:grid-cols-2 lg:grid-cols-4">
          <nav aria-label="Footer"><ul className="grid grid-cols-2">{nav.map((n) => <li key={n.href}><Link href={n.href} className="inline-flex min-h-10 items-center hover:text-primary">{n.label}</Link></li>)}</ul></nav>
          <div>{[contact.mobile, contact.email].map((c) => <a key={c.href} href={c.href} className="flex min-h-10 items-center hover:text-primary">{c.label}</a>)}</div>
          {offices.map((o) => <address key={o.name} className="not-italic"><span className="mb-1 block font-semibold text-foreground">{o.name}</span>{o.address}</address>)}
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 text-sm text-muted-foreground">
          <Link href={versionHref("v3")} className="inline-flex min-h-11 items-center"><Lockup /><span className="sr-only"> home</span></Link>
          <p className="mr-auto">© 2026 ADN DigiNet</p>
          {[["Privacy", links.privacy], ["Refund Policy", links.refund], ["Terms", links.terms]].map(([l, h]) => <a key={l} href={h} className="inline-flex min-h-11 items-center hover:text-foreground">{l}</a>)}
        </div>
      </div>
    </footer>
  );
}
