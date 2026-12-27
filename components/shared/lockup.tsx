import Image from "next/image";
import { cn } from "@/lib/utils";

/** Official ADN DigiNet logo, a divider and "Cloud". The light copy shows wherever a `dark` surface surrounds it. */
export function Lockup({ className }: { className?: string }) {
  const logo = "h-auto w-[124px] sm:w-[136px]";
  return (
    <span className={cn("inline-flex items-center gap-2.5 whitespace-nowrap sm:gap-3", className)}>
      <Image src="/brand/adn-logo.svg" alt="ADN DigiNet" width={236} height={33} unoptimized loading="eager" className={cn(logo, "dark:hidden")} />
      <Image src="/brand/adn-logo-light.svg" alt="ADN DigiNet" width={236} height={33} unoptimized loading="eager" className={cn(logo, "hidden dark:block")} />
      <span aria-hidden className="h-5 w-px shrink-0 bg-field-border" />
      <span className="font-heading text-lg leading-none font-semibold text-foreground">Cloud</span>
    </span>
  );
}
