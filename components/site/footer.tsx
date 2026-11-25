import { ArrowRight, ChevronDown, Mail, MapPin, Phone, Smartphone } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Logo, NodeGrid } from "@/components/site/primitives";
import { contact, links } from "@/lib/content/site";
import { cn } from "@/lib/utils";

export function FinalCta() {
  return (
    <section id="contact" aria-labelledby="cta-title" className="scroll-mt-16 py-16 lg:py-24">
      <div className="container-site">
        <div className="hero-dark relative overflow-hidden rounded-3xl px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
          <NodeGrid />
          <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <h2 id="cta-title" className="text-h1 text-balance text-white">Ready to Power Your Business?</h2>
              <p className="text-body-lg mt-4 text-white/78">Get reliable cloud infrastructure with ADN Cloud.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#pricing" className={cn(buttonVariants({ variant: "brand", size: "lg" }), "w-full sm:w-auto")}>
                  Get Started <ArrowRight aria-hidden data-icon="inline-end" />
                </a>
                <a href={links.contact} className={cn(buttonVariants({ variant: "outline-dark", size: "lg" }), "w-full sm:w-auto")}>
                  Contact Sales
                </a>
              </div>
            </div>
            <ul className="space-y-2 lg:col-span-5 lg:border-l lg:border-white/10 lg:pl-10">
              {[
                { icon: Phone, ...contact.hotline },
                { icon: Smartphone, ...contact.mobile },
                { icon: Mail, ...contact.email },
              ].map((c) => (
                <li key={c.label}>
                  <a href={c.href} className="flex min-h-12 items-center gap-3 rounded-xl font-heading text-lg font-semibold text-white hover:text-brand-green">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-white/8">
                      <c.icon aria-hidden className="size-5 text-brand-green" />
                    </span>
                    {c.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

const columns = [
  {
    title: "Cloud",
    items: [
      { label: "Cloud Hosting", href: "#cloud-hosting" },
      { label: "Cloud VPS", href: "#vps" },
      { label: "Dedicated VPS", href: "#vps" },
      { label: "Add-ons", href: "#addons" },
    ],
  },
  {
    title: "Services",
    items: [
      { label: "Domain Registration", href: "#domains" },
      { label: "SSL Certificates", href: "#ssl" },
      { label: "Web Hosting", href: "#pricing" },
    ],
  },
  {
    title: "Support",
    items: [
      { label: "FAQ", href: "#faq" },
      { label: "Contact", href: links.contact },
      { label: "Support", href: links.help },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "ADN DigiNet", href: links.adn },
      { label: "About", href: links.about },
      { label: "Terms & Conditions", href: links.terms },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-linear-to-b from-teal-900 to-black text-white/78">
      <div className="container-site py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Logo tone="light" />
            <p className="mt-4 max-w-xs text-[15px] leading-6">
              Reliable, secure and scalable cloud hosting by ADN DigiNet, built for businesses in Bangladesh.
            </p>
            <ul className="mt-5 flex gap-2" aria-label="Social media">
              {[
                ["Facebook", links.social.facebook, "M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8z"],
                ["LinkedIn", links.social.linkedin, "M6 9H3v12h3V9zm-1.5-6a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5zM21 21h-3v-6c0-1.5-.5-2.5-1.9-2.5-1.1 0-1.7.8-2 1.5-.1.3-.1.7-.1 1V21h-3V9h3v1.7c.4-.7 1.4-1.9 3.3-1.9 2.4 0 3.7 1.6 3.7 4.9V21z"],
                ["YouTube", links.social.youtube, "M22 8.2a3 3 0 0 0-2-2C18.2 5.7 12 5.7 12 5.7s-6.2 0-8 .5a3 3 0 0 0-2 2A31 31 0 0 0 1.5 12a31 31 0 0 0 .5 3.8 3 3 0 0 0 2 2c1.8.5 8 .5 8 .5s6.2 0 8-.5a3 3 0 0 0 2-2 31 31 0 0 0 .5-3.8 31 31 0 0 0-.5-3.8zM10 15.2V8.8l5.2 3.2-5.2 3.2z"],
              ].map(([label, href, d]) => (
                <li key={label}>
                  <a href={href} aria-label={label} className="flex size-11 items-center justify-center rounded-xl bg-white/8 text-white/80 transition-colors hover:bg-white/15 hover:text-white">
                    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                      <path d={d} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {columns.map((col) => {
            const list = (cls: string) => (
              <ul className={cls}>
                {col.items.map((it) => (
                  <li key={it.label}>
                    <a href={it.href} className="inline-flex min-h-10 items-center text-[15px] text-white/85 hover:text-brand-green lg:min-h-0">
                      {it.label}
                    </a>
                  </li>
                ))}
              </ul>
            );
            return (
              <div key={col.title}>
                {/* Mobile: collapsible group */}
                <details className="group border-b border-white/10 lg:hidden">
                  <summary className="flex h-12 cursor-pointer list-none items-center justify-between font-heading text-sm font-semibold tracking-wide text-border-strong uppercase [&::-webkit-details-marker]:hidden">
                    {col.title}
                    <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
                  </summary>
                  {list("space-y-1 pb-4")}
                </details>
                {/* Desktop: always visible */}
                <div className="hidden lg:block">
                  <p className="font-heading text-sm font-semibold tracking-wide text-border-strong uppercase">{col.title}</p>
                  {list("mt-4 space-y-3")}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 grid gap-8 border-t border-white/10 pt-10 md:grid-cols-3">
          <address className="not-italic">
            <p className="font-heading text-sm font-semibold text-white">Registered Office</p>
            <p className="mt-2 flex gap-2 text-[15px] leading-6"><MapPin aria-hidden className="mt-1 size-4 shrink-0 text-brand-green" /> {contact.registeredOffice}</p>
          </address>
          <address className="not-italic">
            <p className="font-heading text-sm font-semibold text-white">Corporate Office</p>
            <p className="mt-2 flex gap-2 text-[15px] leading-6"><MapPin aria-hidden className="mt-1 size-4 shrink-0 text-brand-green" /> {contact.corporateOffice}</p>
          </address>
          <div>
            <p className="font-heading text-sm font-semibold text-white">Contact</p>
            <ul className="mt-2 space-y-1.5 text-[15px]">
              <li><a className="hover:text-brand-green" href={contact.hotline.href}>{contact.hotline.label}</a></li>
              <li><a className="hover:text-brand-green" href={contact.mobile.href}>{contact.mobile.label}</a></li>
              <li><a className="hover:text-brand-green" href={contact.email.href}>{contact.email.label}</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-site flex flex-col items-center gap-3 py-6 text-sm text-white/60 sm:flex-row sm:justify-between">
          <p>© 2026 ADN DigiNet. All rights reserved.</p>
          <ul className="flex gap-5">
            <li><a href={links.privacy} className="hover:text-white">Privacy</a></li>
            <li><a href={links.refund} className="hover:text-white">Refund Policy</a></li>
            <li><a href={links.terms} className="hover:text-white">Terms</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
