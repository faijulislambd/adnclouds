"use client";

import { useEffect, useState } from "react";
import { ArrowRight, ChevronRight, Menu, Phone } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "@/components/site/primitives";
import { contact, links, navItems } from "@/lib/content/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll-spy: underline the nav item whose section is in view.
  useEffect(() => {
    const sections = navItems
      .map((n) => document.querySelector(n.href))
      .filter((el): el is Element => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const solid = scrolled;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-200",
        solid ? "border-b border-border bg-white/90 backdrop-blur-md" : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="container-site flex h-16 items-center justify-between gap-6 lg:h-18">
        <a href="#top" aria-label="ADN Cloud home" className="rounded-lg">
          <Logo tone={solid ? "dark" : "light"} />
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={active === item.href ? "true" : undefined}
                  className={cn(
                    "relative inline-flex h-10 items-center rounded-lg px-3 text-[15px] font-medium transition-colors",
                    solid ? "text-ink-body hover:text-teal-900" : "text-white/80 hover:text-white",
                    "after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:rounded-full after:bg-brand-green after:opacity-0 after:transition-opacity aria-[current]:after:opacity-100",
                    active === item.href && (solid ? "text-teal-900" : "text-white"),
                  )}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <a
            href={links.portal}
            className={cn(
              "inline-flex h-11 items-center rounded-lg px-3 text-[15px] font-semibold transition-colors",
              solid ? "text-teal-900 hover:text-brand-green-strong" : "text-white hover:text-brand-green",
            )}
          >
            Login
          </a>
          <a href="#pricing" className={buttonVariants({ variant: solid ? "default" : "brand" })}>
            Get Started <ArrowRight aria-hidden data-icon="inline-end" />
          </a>
        </div>

        <Sheet>
          <SheetTrigger
            aria-label="Open menu"
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-xl lg:hidden",
              solid ? "text-teal-900 hover:bg-muted" : "text-white hover:bg-white/10",
            )}
          >
            <Menu aria-hidden className="size-6" />
          </SheetTrigger>
          <SheetContent side="right" className="w-full max-w-sm gap-0 bg-white p-0">
            <div className="flex h-16 items-center border-b border-border px-5">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <Logo />
            </div>
            <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5">
              <ul>
                {navItems.map((item) => (
                  <li key={item.href} className="border-b border-border">
                    <SheetClose
                      render={<a href={item.href} />}
                      nativeButton={false}
                      className="flex h-14 w-full items-center justify-between font-heading text-base font-medium text-teal-900"
                    >
                      {item.label}
                      <ChevronRight aria-hidden className="size-5 text-muted-foreground" />
                    </SheetClose>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="space-y-3 border-t border-border p-5">
              <SheetClose
                render={<a href="#pricing" />}
                nativeButton={false}
                className={cn(buttonVariants(), "w-full")}
              >
                Get Started <ArrowRight aria-hidden data-icon="inline-end" />
              </SheetClose>
              <a href={links.portal} className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
                Login
              </a>
              <a
                href={contact.hotline.href}
                className="flex h-11 items-center justify-center gap-2 text-sm font-semibold text-brand-green-strong"
              >
                <Phone aria-hidden className="size-4" /> {contact.hotline.label}
              </a>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
