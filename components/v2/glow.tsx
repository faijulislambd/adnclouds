"use client";

import { cn } from "@/lib/utils";

/** Soft light that follows the cursor. Sets CSS variables only, so nothing re-renders. */
export function Glow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className={cn("group/glow relative h-full overflow-hidden rounded-lg border border-border bg-card transition-colors duration-200 hover:border-field-border", className)}
    >
      <div aria-hidden className="glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/glow:opacity-100" />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
