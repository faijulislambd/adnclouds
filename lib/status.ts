import type { DomainRow } from "@/lib/types";

export type BadgeKind =
  | "available"
  | "regthroughus"
  | "regthroughothers"
  | "unknown"
  | "notInReseller"
  | "notInWhmcs"
  | "externalRegistrar"
  | "whmcsStatus";

export const BADGE_LABELS: Record<Exclude<BadgeKind, "whmcsStatus">, string> = {
  available: "Available",
  regthroughus: "Registered through us",
  regthroughothers: "Registered elsewhere",
  unknown: "Unknown",
  notInReseller: "Not found in Reseller",
  notInWhmcs: "Not found in WHMCS",
  externalRegistrar: "External registrar",
};

export type RowBadge = { kind: BadgeKind; label: string };

/** Status badges for a table row (also used for the CSV "Status" column). */
export function rowBadges(row: DomainRow): RowBadge[] {
  const badges: RowBadge[] = [];
  if (!row.inReseller) {
    const kind = row.externalRegistrar ? "externalRegistrar" : "notInReseller";
    badges.push({ kind, label: BADGE_LABELS[kind] });
  }
  if (!row.inWhmcs) badges.push({ kind: "notInWhmcs", label: BADGE_LABELS.notInWhmcs });
  if (row.whmcsStatus) badges.push({ kind: "whmcsStatus", label: row.whmcsStatus });
  return badges;
}

/** WHMCS domain statuses; the first six are shown by default. */
export const WHMCS_STATUSES = [
  "Active",
  "Pending",
  "Pending Transfer",
  "Grace",
  "Redemption",
  "Expired",
  "Cancelled",
  "Transferred Away",
  "Fraud",
] as const;
export const DEFAULT_WHMCS_STATUSES: string[] = WHMCS_STATUSES.slice(0, 6);
