"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Phone } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { contact, links } from "@/lib/data/contact";
import type { Version } from "@/lib/version";
import { cn } from "@/lib/utils";
import { cta } from "./cta";
import { useActiveNav } from "./use-active-nav";

/** Mobile menu. `dark` goes on the panel itself because it renders outside the version wrapper. */
export function MobileNav({ version, dark, className }: { version: Version; dark?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  const nav = useActiveNav(version);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger aria-label="Open menu" className={cn("inline-flex size-11 items-center justify-center rounded-xl text-foreground hover:bg-accent hover:text-accent-foreground lg:hidden", className)}>
        <Menu aria-hidden className="size-6" />
      </SheetTrigger>
      <SheetContent showCloseButton className={cn("w-full max-w-sm gap-0 p-0 [&_[data-slot=sheet-close]]:size-11", dark && "dark scheme-dark")}>
        <SheetTitle className="flex h-16 items-center border-b border-border px-5">Menu</SheetTitle>
        <nav aria-label="Mobile" data-lenis-prevent className="flex-1 overflow-y-auto px-5 py-2">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              aria-current={n.active ? "page" : undefined}
              className="flex h-13 items-center border-b border-border text-base font-medium text-foreground aria-[current]:font-semibold aria-[current]:text-primary"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="grid gap-3 border-t border-border p-5">
          <a href={links.order} className={cta("solid")}>Get Started</a>
          <a href={links.login} className={cta("outline")}>Login</a>
          <a href={contact.hotline.href} className={cta("text")}><Phone aria-hidden /> {contact.hotline.label}</a>
        </div>
      </SheetContent>
    </Sheet>
  );
}
