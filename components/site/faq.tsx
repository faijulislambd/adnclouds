"use client";

import { useState } from "react";
import { Phone, Plus } from "lucide-react";
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionHeader } from "@/components/site/primitives";
import { cloudFaqs, contact, domainFaqs } from "@/lib/content/site";

export function Faq() {
  const [group, setGroup] = useState<"cloud" | "domains">("cloud");
  const faqs = group === "cloud" ? cloudFaqs : domainFaqs;

  return (
    <section id="faq" aria-labelledby="faq-title" className="section-pad scroll-mt-16 bg-surface-mint">
      <div className="container-site grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <SectionHeader id="faq-title" eyebrow="FAQ" title="Frequently Asked Questions" lead="Answers to common questions about our cloud services and domains." />
          <div className="mt-8 hidden rounded-2xl border border-border bg-white p-6 lg:block">
            <ContactCard />
          </div>
        </div>
        <div className="lg:col-span-8">
          <Tabs value={group} onValueChange={(v) => setGroup(v as typeof group)}>
            <TabsList className="h-auto! rounded-xl border border-border bg-white p-1">
              <TabsTrigger value="cloud" className="h-10 rounded-lg px-4 font-heading text-[15px] font-semibold data-active:bg-teal-900! data-active:text-white!">
                Cloud &amp; Hosting
              </TabsTrigger>
              <TabsTrigger value="domains" className="h-10 rounded-lg px-4 font-heading text-[15px] font-semibold data-active:bg-teal-900! data-active:text-white!">
                Domains
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <AccordionPrimitive.Root key={group} className="mt-6 border-t border-border">
            {faqs.map((f, i) => (
              <AccordionPrimitive.Item key={f.q} className="border-b border-border">
                <AccordionPrimitive.Header>
                  <AccordionPrimitive.Trigger className="group flex w-full items-start gap-4 py-5 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">
                    <span className="mt-0.5 font-heading text-sm font-semibold text-muted-foreground tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 font-heading text-[17px] font-semibold text-ink sm:text-lg">{f.q}</span>
                    <Plus
                      aria-hidden
                      className="mt-0.5 size-5 shrink-0 text-brand-green-strong transition-transform duration-200 group-aria-expanded:rotate-45"
                    />
                  </AccordionPrimitive.Trigger>
                </AccordionPrimitive.Header>
                <AccordionPrimitive.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0">
                  <p className="pr-9 pb-5 pl-9 text-ink-body">{f.a}</p>
                </AccordionPrimitive.Panel>
              </AccordionPrimitive.Item>
            ))}
          </AccordionPrimitive.Root>

          <div className="mt-8 rounded-2xl border border-border bg-white p-6 lg:hidden">
            <ContactCard />
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactCard() {
  return (
    <>
      <p className="font-heading text-lg font-semibold text-ink">Still have questions?</p>
      <p className="mt-1 text-sm text-ink-body">Our team is happy to help you choose the right plan.</p>
      <a href={contact.hotline.href} className="mt-4 inline-flex h-11 items-center gap-2 font-heading font-semibold text-brand-green-strong hover:underline">
        <Phone aria-hidden className="size-4" /> {contact.hotline.label}
      </a>
    </>
  );
}
