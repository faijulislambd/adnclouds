import { cn } from "@/lib/utils";

/** Mono price, or Poppins with `brand` (ADN's own price style). The Taka sign uses its own font because JetBrains Mono has no ৳ glyph. */
export function Price({ value, className, brand }: { value: string; className?: string; brand?: boolean }) {
  return (
    <span className={cn(brand ? "font-heading" : "font-mono", "font-bold tracking-tight whitespace-nowrap tabular-nums", className)}>
      <span className="mr-[0.06em] font-taka">৳</span>
      {value.replace("৳", "")}
    </span>
  );
}
