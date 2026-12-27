import { cn } from "@/lib/utils";

/** Mono price. The Taka sign uses its own font because JetBrains Mono has no ৳ glyph. */
export function Price({ value, className }: { value: string; className?: string }) {
  return (
    <span className={cn("font-mono font-bold tracking-tight whitespace-nowrap tabular-nums", className)}>
      <span className="mr-[0.06em] font-taka">৳</span>
      {value.replace("৳", "")}
    </span>
  );
}
