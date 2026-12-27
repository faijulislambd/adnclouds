import { LockKeyhole } from "lucide-react";
import { defaultTlds } from "@/lib/data/features";
import { cn } from "@/lib/utils";
import type { AccentKind } from "./three/accents";

/** Static drawing of the rack. Shown before, instead of, or without the 3D scene. */
export function RackPoster({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 320 420" className={cn("text-primary", className)}>
      <rect x="10" y="6" width="300" height="408" rx="6" className="fill-muted stroke-field-border" strokeWidth="2" />
      {Array.from({ length: 9 }, (_, u) => (
        <g key={u} transform={`translate(24 ${22 + u * 43})`}>
          <rect width="272" height="34" rx="3" className="fill-card stroke-border" />
          {Array.from({ length: 8 }, (_, b) => <rect key={b} x={12 + b * 22} y="7" width="16" height="20" rx="1.5" className="fill-teal-900" />)}
          {[0, 1, 2].map((l) => <rect key={l} x={212 + l * 16} y="13" width="8" height="8" rx="1" fill="currentColor" opacity={(u + l) % 3 === 0 ? 0.35 : 1} />)}
        </g>
      ))}
    </svg>
  );
}

export function AccentPoster({ kind }: { kind: AccentKind }) {
  if (kind === "lock") return <LockKeyhole aria-hidden className="size-44 text-primary lg:size-60" strokeWidth={1.25} />;
  if (kind === "tlds") return <div aria-hidden className="grid gap-4 font-heading text-4xl font-semibold lg:text-5xl">{defaultTlds.map((t, i) => <span key={t} className={cn("w-fit px-7 py-3", i % 2 ? "ml-16 bg-primary text-primary-foreground" : "bg-accent text-accent-foreground")}>{t}</span>)}</div>;
  if (kind === "cores") return <div aria-hidden className="grid w-64 grid-cols-8 gap-1.5 lg:w-80">{Array.from({ length: 64 }, (_, i) => <span key={i} className={cn("aspect-square", (i * 7) % 5 < 2 ? "bg-primary" : "bg-accent")} />)}</div>;
  return <div aria-hidden className="grid w-64 gap-3 lg:w-80">{[1, 0, 0, 0, 0].map((top, i) => <span key={i} className={cn("h-12 rounded-[50%/40%]", top ? "bg-primary" : "bg-accent")} />)}</div>;
}
