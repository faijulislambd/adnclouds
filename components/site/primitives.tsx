import { cn } from "@/lib/utils";

/** ADN Cloud wordmark. Swap the mark for the official ADN SVG when available. */
export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const light = tone === "light";
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 36 36" className="size-9 shrink-0" aria-hidden="true">
        <rect width="36" height="36" rx="10" fill={light ? "#0cc56a" : "#01974d"} />
        <path
          d="M11.5 24.5h13.2a4.8 4.8 0 0 0 .6-9.56 6.4 6.4 0 0 0-12.3 1.7A3.95 3.95 0 0 0 11.5 24.5Z"
          fill="none"
          stroke={light ? "#003940" : "#fff"}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M15 20.5h6M15 17.5h3" stroke={light ? "#003940" : "#fff"} strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={cn("font-heading text-[19px] font-semibold tracking-tight", light ? "text-white" : "text-logo-grey")}>
          ADN <span className={light ? "text-brand-green" : "text-brand-green-strong"}>Cloud</span>
        </span>
        <span className={cn("mt-1 hidden text-[11px] font-medium sm:block", light ? "text-white/60" : "text-muted-foreground")}>
          by ADN DigiNet
        </span>
      </span>
    </span>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  lead,
  align = "left",
  tone = "light",
  className,
  id,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
  id?: string;
}) {
  const dark = tone === "dark";
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <p className={cn("text-eyebrow flex items-center gap-2", align === "center" && "justify-center", dark && "text-brand-green")}>
          <span aria-hidden="true" className={cn("h-0.5 w-6 rounded-full", dark ? "bg-brand-green" : "bg-brand-green-strong")} />
          {eyebrow}
        </p>
      )}
      <h2 id={id} className={cn("text-h2 mt-3 text-balance", dark && "text-white")}>
        {title}
      </h2>
      {lead && (
        <p className={cn("text-body-lg mt-4 text-pretty", dark ? "text-white/75" : "text-ink-body")}>{lead}</p>
      )}
    </div>
  );
}

/** Icon in a rounded chip — used as the feature marker everywhere. */
export function IconChip({
  icon: Icon,
  tone = "mint",
  size = "md",
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  tone?: "mint" | "dark" | "white";
  size?: "md" | "lg";
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-xl",
        size === "md" ? "size-11" : "size-12",
        tone === "mint" && "bg-mint-tint text-teal-900",
        tone === "white" && "border border-border bg-white text-brand-green-strong",
        tone === "dark" && "bg-brand-green/12 text-brand-green ring-1 ring-brand-green/25",
      )}
    >
      <Icon aria-hidden className="size-6 stroke-[1.75]" />
    </span>
  );
}

/** Faint dot grid with a few connected nodes — the ADN Cloud signature on dark bands. */
export function NodeGrid({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}>
      <defs>
        <pattern id="adn-dots" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1.2" fill="white" fillOpacity="0.08" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#adn-dots)" />
    </svg>
  );
}
