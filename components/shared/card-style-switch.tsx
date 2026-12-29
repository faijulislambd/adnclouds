"use client";

import { cardStyles, setCardStyle, useCardStyle } from "@/lib/card-style";
import { cn } from "@/lib/utils";

/** "Card style: Classic+ · Flip · Live Spec". The choice is saved and shared by every version. */
export function CardStyleSwitch({ className }: { className?: string }) {
  const style = useCardStyle();
  return (
    <div role="radiogroup" aria-label="Card style" className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 text-sm", className)}>
      <span aria-hidden className="font-medium text-muted-foreground">Card style</span>
      <span className="inline-flex rounded-full border border-field-border bg-background p-1">
        {cardStyles.map((s) => (
          <button
            key={s.value}
            type="button"
            role="radio"
            aria-checked={style === s.value}
            onClick={() => setCardStyle(s.value)}
            onKeyDown={(e) => {
              const i = cardStyles.findIndex((c) => c.value === style);
              const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = cardStyles[(i + step + cardStyles.length) % cardStyles.length];
              setCardStyle(next.value);
              (e.currentTarget.parentElement?.querySelector(`[data-style="${next.value}"]`) as HTMLElement | null)?.focus();
            }}
            tabIndex={style === s.value ? 0 : -1}
            data-style={s.value}
            className="min-h-9 rounded-full px-3.5 font-heading font-semibold text-foreground transition-colors duration-150 hover:bg-accent aria-checked:bg-adn-teal aria-checked:text-on-dark max-sm:min-h-11"
          >
            {s.label}
          </button>
        ))}
      </span>
    </div>
  );
}
