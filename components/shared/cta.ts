import { cn } from "@/lib/utils";

/** Button classes built only from theme tokens, so they work in light and dark. */
export function cta(kind: "solid" | "outline" | "text" = "solid", className?: string) {
  return cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-center font-heading text-[15px] font-semibold transition-[background-color,border-color,color,scale] duration-150 active:scale-[0.98] [&_svg]:size-4 [&_svg]:shrink-0",
    kind === "solid" && "bg-primary text-primary-foreground hover:bg-brand-green-hover",
    kind === "outline" && "border border-field-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground",
    kind === "text" && "px-0 text-primary underline-offset-4 hover:underline",
    className,
  );
}
