import { formatDhaka } from "@/lib/dates";
import { rowBadges } from "@/lib/status";
import type { DomainRow } from "@/lib/types";

const HEADERS = [
  "Domain",
  "Reseller Expiry",
  "Deletion Date",
  "WHMCS Domain Due",
  "Owner",
  "Company",
  "Phone",
  "Email",
  "Hosting Package",
  "Hosting Status",
  "Hosting Due",
  "Status",
];

function cell(value: string | undefined): string {
  let v = value ?? "—";
  // Stop spreadsheet apps from evaluating text as a formula (OWASP CSV injection).
  // Phones like +880… also get the prefix, which keeps them as text in Excel.
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
  return /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

/** RFC 4180 CSV with a BOM so Excel opens UTF-8 (Bangla) correctly. */
export function toCsv(rows: DomainRow[]): string {
  const lines = rows.map((r) =>
    [
      r.domain,
      formatDhaka(r.resellerExpiry),
      formatDhaka(r.deletionDate),
      formatDhaka(r.whmcsDomainDue),
      r.ownerName,
      r.company,
      r.phone,
      r.email,
      r.hostingPackage,
      r.hostingStatus,
      r.hostingDue ? formatDhaka(r.hostingDue) : undefined,
      rowBadges(r).map((b) => b.label).join("; "),
    ]
      .map(cell)
      .join(","),
  );
  return "﻿" + [HEADERS.join(","), ...lines].join("\r\n");
}

/** Triggers a browser download of the CSV text. */
export function downloadCsv(filename: string, csv: string): void {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
