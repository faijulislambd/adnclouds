import { Cloud } from "lucide-react";
import { cn } from "@/lib/utils";

/** Text wordmark. Swap for the official ADN logo file when it is supplied. */
export function Lockup({ className, iconClassName }: { className?: string; iconClassName?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-heading text-lg font-semibold tracking-tight whitespace-nowrap text-foreground", className)}>
      <Cloud aria-hidden className={cn("size-6 text-primary", iconClassName)} strokeWidth={2.25} />
      <span>ADN <span className="text-primary">Cloud</span></span>
    </span>
  );
}
