"use client";

import { Tabs } from "@base-ui/react/tabs";
import { cn } from "@/lib/utils";

/** ADN's tabs, measured from the live site: white rounded container, dark teal active tab. Identical in every version. */
export function PlanTabs<T extends string>({ value, onChange, items, label, className, children }: {
  value: T;
  onChange: (value: T) => void;
  items: readonly { value: T; label: string; tagline?: string }[];
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Tabs.Root value={value} onValueChange={(v) => onChange(v as T)}>
      <Tabs.List
        aria-label={label}
        activateOnFocus
        className={cn("grid gap-1 rounded-xl border-2 border-adn-line bg-card p-1.5 lg:p-3", items.length > 3 ? "grid-cols-2 lg:grid-cols-4" : "auto-cols-fr grid-flow-col", className)}
      >
        {items.map((t) => (
          <Tabs.Tab
            key={t.value}
            value={t.value}
            className="flex min-h-13 min-w-0 flex-col items-center justify-center rounded-xl px-1.5 py-2 text-center font-heading text-foreground transition-colors duration-200 not-data-active:hover:bg-accent data-active:bg-adn-teal data-active:text-on-dark sm:px-4 lg:px-7 lg:py-3"
          >
            <span className={cn("text-sm leading-5 font-semibold sm:text-lg sm:leading-6", items.length > 3 ? "lg:text-xl" : "lg:text-2xl lg:leading-8")}>{t.label}</span>
            {t.tagline && <span className="mt-1 hidden max-w-md text-sm leading-5 opacity-90 lg:block">{t.tagline}</span>}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      <Tabs.Panel value={value} className="mt-8">
        <div key={value} className="page-in">{children}</div>
      </Tabs.Panel>
    </Tabs.Root>
  );
}
