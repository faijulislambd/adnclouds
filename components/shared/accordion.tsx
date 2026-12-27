"use client";

import { Accordion } from "@base-ui/react/accordion";
import { Plus } from "lucide-react";
import type { Faq } from "@/lib/data/faq";
import { cn } from "@/lib/utils";

export function FaqAccordion({ items, className, questionClassName }: { items: Faq[]; className?: string; questionClassName?: string }) {
  return (
    <Accordion.Root className={cn("border-t border-border", className)}>
      {items.map((f) => (
        <Accordion.Item key={f.q} className="border-b border-border">
          <Accordion.Header className="font-heading">
            <Accordion.Trigger className={cn("group flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left text-base font-semibold text-foreground", questionClassName)}>
              {f.q}
              <Plus aria-hidden className="size-5 shrink-0 text-primary transition-transform duration-200 group-aria-expanded:rotate-45" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-250 ease-out data-ending-style:h-0 data-starting-style:h-0">
            <p className="max-w-prose pb-6 text-foreground/80">{f.a}</p>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
