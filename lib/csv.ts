import { formatDhaka } from "@/lib/dates";
import type { DomainRow } from "@/lib/types";

const HEADERS = ["Due", "Domain", "Company", "Owner", "Phone", "Email", "Invoice"];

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
      r.whmcsDomainDue ? formatDhaka(r.whmcsDomainDue) : undefined,
      r.domain,
      r.company,
      r.ownerName,
      r.phone,
      r.email,
      r.invoiceNumber,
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
