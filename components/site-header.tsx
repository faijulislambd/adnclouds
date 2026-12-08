import { GlobeIcon } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-primary text-primary-foreground dark:border-border dark:bg-card dark:text-foreground">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-brand-green text-[#06181c]">
            <GlobeIcon className="size-5" aria-hidden />
          </span>
          <div className="leading-tight">
            <p className="text-base font-semibold tracking-tight">ADN Domain Manager</p>
            <p className="text-xs opacity-80">Availability &amp; renewals</p>
          </div>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
