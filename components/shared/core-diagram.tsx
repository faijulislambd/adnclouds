"use client";

import { cn } from "@/lib/utils";

/** Eight CPU cores. Shared: every core is split between tenants. Dedicated: four cores are solidly yours. Illustration only. */
export function CoreDiagram({ type, row, className, coreClassName }: { type: "shared" | "dedicated"; /** All eight cores in one row. */ row?: boolean; className?: string; coreClassName?: string }) {
  const shared = type === "shared";
  return (
    <figure className={className}>
      <div role="img" aria-label={shared ? "Eight CPU cores, each split between you and other servers" : "Eight CPU cores, four of them reserved only for you"} className={cn("grid", row ? "grid-cols-8 gap-1.5 sm:gap-2" : "grid-cols-4 gap-3")}>
        {Array.from({ length: 8 }, (_, i) => {
          const mine = !shared && i < 4;
          return (
            <div key={i} className={cn("relative aspect-square overflow-hidden rounded-xl border border-border bg-muted", coreClassName)}>
              {/* Your slice grows to the full core when dedicated. */}
              <div className="absolute inset-0 origin-bottom bg-primary transition-transform duration-300 ease-out" style={{ transform: `scaleY(${shared ? 0.3 : mine ? 1 : 0})`, transitionDelay: `${i * 20}ms` }} />
              <div className={cn("absolute inset-x-0 top-[35%] border-t border-dashed border-field-border transition-opacity duration-200", !shared && "opacity-0")} />
              <span className={cn("absolute font-mono text-xs transition-colors", row ? "top-1 left-1.5" : "top-2 left-2.5", mine ? "text-primary-foreground" : "text-muted-foreground")}>{i + 1}</span>
            </div>
          );
        })}
      </div>
      <figcaption className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <span className="flex items-center gap-2"><span aria-hidden className="size-3 rounded-sm bg-primary" /> Your server</span>
        <span className="flex items-center gap-2"><span aria-hidden className="size-3 rounded-sm border border-field-border bg-muted" /> Other servers</span>
        <span>Illustration, not exact core counts.</span>
      </figcaption>
    </figure>
  );
}
