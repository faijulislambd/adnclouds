import {
  AlertTriangleIcon,
  BadgeCheckIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  CircleHelpIcon,
  ExternalLinkIcon,
  ShieldXIcon,
  type LucideIcon,
} from "lucide-react";
import { IconTip } from "@/components/icon-tip";
import { cn } from "@/lib/utils";
import { BADGE_LABELS, type BadgeKind } from "@/lib/status";

const STYLES: Record<BadgeKind, { className: string; icon: LucideIcon }> = {
  available: { className: "bg-success-soft text-success border-success/30", icon: CircleCheckIcon },
  regthroughus: { className: "bg-primary text-primary-foreground border-transparent", icon: BadgeCheckIcon },
  regthroughothers: { className: "bg-warning-soft text-warning border-warning/30", icon: ExternalLinkIcon },
  unknown: { className: "bg-muted text-muted-foreground border-border", icon: CircleHelpIcon },
  notInReseller: { className: "bg-destructive/10 text-destructive border-destructive/40", icon: ShieldXIcon },
  notInWhmcs: { className: "bg-destructive/10 text-destructive border-destructive/40", icon: ShieldXIcon },
  externalRegistrar: { className: "bg-warning-soft text-warning border-warning/30", icon: ExternalLinkIcon },
  whmcsStatus: { className: "bg-secondary text-secondary-foreground border-border", icon: CircleDashedIcon },
};

const STATUS_TONE: Record<string, string> = {
  Active: "bg-success-soft text-success border-success/30",
  Expired: "bg-warning-soft text-warning border-warning/30",
  Grace: "bg-warning-soft text-warning border-warning/30",
  Redemption: "bg-destructive/10 text-destructive border-destructive/40",
};

function resolve(kind: BadgeKind, label?: string) {
  const style = STYLES[kind];
  const Icon =
    kind === "whmcsStatus" && label === "Expired" ? AlertTriangleIcon : kind === "whmcsStatus" && label === "Active" ? CircleCheckIcon : style.icon;
  const tone = (kind === "whmcsStatus" && label ? STATUS_TONE[label] : undefined) ?? style.className;
  const text = label ?? (kind === "whmcsStatus" ? "" : BADGE_LABELS[kind]);
  return { Icon, tone, text };
}

/** Icon-only status (table cells). The label is read out by screen readers and shown as a tooltip. */
export function StatusIcon({ kind, label }: { kind: BadgeKind; label?: string }) {
  const { Icon, tone, text } = resolve(kind, label);
  const prefix = kind === "whmcsStatus" ? "WHMCS: " : "";
  return (
    <IconTip label={prefix + text}>
      <span
        role="img"
        aria-label={prefix + text}
        tabIndex={0}
        className={cn(
          "inline-grid size-7 place-items-center rounded-full border focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          tone,
        )}
      >
        <Icon className="size-3.5" aria-hidden />
      </span>
    </IconTip>
  );
}

/** Status pill: always icon + text, never colour alone. */
export function StatusBadge({ kind, label, className }: { kind: BadgeKind; label?: string; className?: string }) {
  const { Icon, tone, text } = resolve(kind, label);
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 text-xs font-medium",
        tone,
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden />
      {text}
    </span>
  );
}
