"use client";

import { Tabs } from "@base-ui/react/tabs";
import { FaqAccordion } from "@/components/shared/accordion";
import type { Faq } from "@/lib/data/faq";

/** Questions on the left, answer on the right. Becomes an accordion on small screens. */
export function TwoPaneFaq({ items }: { items: Faq[] }) {
  return (
    <>
      <FaqAccordion items={items} className="lg:hidden" />
      <Tabs.Root defaultValue={Math.max(items.findIndex((f) => !f.a.startsWith("[")), 0)} orientation="vertical" className="hidden gap-12 lg:grid lg:grid-cols-2">
        <Tabs.List aria-label="Questions" className="flex flex-col gap-1">
          {items.map((f, i) => (
            <Tabs.Tab key={f.q} value={i} className="min-h-13 rounded-2xl px-5 py-3 text-left font-heading font-medium text-foreground transition-colors hover:bg-accent/50 data-active:bg-accent data-active:font-semibold data-active:text-accent-foreground">
              {f.q}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        <div className="rounded-3xl border border-border bg-card p-10">
          {items.map((f, i) => (
            <Tabs.Panel key={f.q} value={i}>
              <div className="page-in">
                <h3 className="text-h3">{f.q}</h3>
                <p className="text-body-lg mt-4 text-ink-body">{f.a}</p>
              </div>
            </Tabs.Panel>
          ))}
        </div>
      </Tabs.Root>
    </>
  );
}
