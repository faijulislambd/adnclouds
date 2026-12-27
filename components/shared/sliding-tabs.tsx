"use client";

import { useId } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

const looks = {
  /** Filled pill */
  pill: { list: "rounded-full bg-muted p-1 ring-1 ring-border", tab: "rounded-full px-5 data-active:text-primary-foreground", mark: "inset-0 rounded-full bg-primary" },
  /** Console segments */
  segment: { list: "rounded-md border border-border bg-background p-1", tab: "rounded-sm px-4 font-mono! text-sm data-active:text-accent-foreground", mark: "inset-0 rounded-sm bg-accent" },
  /** Large underlined words */
  line: { list: "gap-6 border-b border-border", tab: "px-0 text-lg data-active:text-foreground", mark: "inset-x-0 -bottom-px h-0.5 bg-primary" },
};

/** Accessible tabs with an indicator that slides between items. The panel shows `children` for the current value. */
export function SlidingTabs<T extends string>({
  value, onChange, items, label, look = "pill", className, panelClassName, children,
}: {
  value: T;
  onChange: (value: T) => void;
  items: readonly { value: T; label: string }[];
  label: string;
  look?: keyof typeof looks;
  className?: string;
  panelClassName?: string;
  children: React.ReactNode;
}) {
  const id = useId();
  const reduce = useReducedMotion();
  const s = looks[look];
  return (
    <Tabs.Root value={value} onValueChange={(v) => onChange(v as T)}>
      <div className={cn("-mx-1 overflow-x-auto px-1 py-1 [scrollbar-width:none]", className)}>
        <Tabs.List aria-label={label} activateOnFocus className={cn("inline-flex min-w-max", s.list)}>
          {items.map((t) => (
            <Tabs.Tab
              key={t.value}
              value={t.value}
              className={cn("relative h-11 font-heading text-[15px] font-semibold whitespace-nowrap text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-offset-[-3px]", s.tab)}
            >
              {value === t.value && (
                <motion.span layoutId={`tab-${id}`} aria-hidden className={cn("absolute", s.mark)} transition={{ duration: reduce ? 0 : 0.28, ease: EASE }} />
              )}
              <span className="relative">{t.label}</span>
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </div>
      <Tabs.Panel value={value} className={cn("mt-6", panelClassName)}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={value}
            initial={{ opacity: 0, y: reduce ? 0 : 8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.24, ease: EASE } }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </Tabs.Panel>
    </Tabs.Root>
  );
}
