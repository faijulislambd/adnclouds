"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { EyeIcon, MailIcon, PhoneIcon } from "lucide-react";
import { IconTip } from "@/components/icon-tip";
import { StatusIcon } from "@/components/status-badge";
import { formatDhaka } from "@/lib/dates";
import { hostingState, rowBadges, type HostingState } from "@/lib/status";
import type { DomainRow } from "@/lib/types";
import { cn } from "@/lib/utils";

const time = (iso?: string) => (iso ? Date.parse(iso) : undefined);

const Dash = () => <span className="text-muted-foreground" aria-label="Not available">—</span>;

function DateCell({ iso }: { iso?: string }) {
  return iso ? <span className="tabular-nums whitespace-nowrap">{formatDhaka(iso)}</span> : <Dash />;
}

const dateColumn = (id: string, header: string, pick: (r: DomainRow) => string | undefined): ColumnDef<DomainRow> => ({
  id,
  header,
  accessorFn: (r) => time(pick(r)),
  sortUndefined: "last",
  cell: ({ row }) => <DateCell iso={pick(row.original)} />,
});

const textColumn = (id: "ownerName" | "company", header: string): ColumnDef<DomainRow> => ({
  id,
  header,
  accessorFn: (r) => r[id]?.toLowerCase(),
  sortUndefined: "last",
  cell: ({ row }) => (row.original[id] ? <span>{row.original[id]}</span> : <Dash />),
});

const HOSTING_DOT: Record<HostingState, string> = {
  active: "bg-success",
  expired: "bg-destructive",
  none: "bg-muted-foreground/35",
};
const HOSTING_RANK: Record<HostingState, number> = { active: 0, expired: 1, none: 2 };

/** Paid green, Unpaid/Overdue amber, anything else (Draft, Refunded…) gray. */
export function invoiceDot(status?: string): string {
  const s = status?.toLowerCase();
  if (s === "paid") return "bg-success";
  if (s === "unpaid" || s === "overdue" || s === "payment pending") return "bg-warning";
  return "bg-muted-foreground/35";
}

export function hostingLabel(row: DomainRow): string {
  const state = hostingState(row);
  if (state === "none") return "No hosting";
  const due = row.hostingDue ? `, due ${formatDhaka(row.hostingDue)}` : "";
  return `${row.hostingPackage} — ${row.hostingStatus ?? "Unknown"}${due}`;
}

function ContactIcon({ href, label, missing, children }: { href?: string; label: string; missing: string; children: React.ReactNode }) {
  const base = "inline-grid size-8 place-items-center rounded-md";
  if (!href) {
    return (
      <span className={cn(base, "text-muted-foreground/40")} role="img" aria-label={missing} title={missing}>
        {children}
      </span>
    );
  }
  return (
    <IconTip label={label}>
      <a
        href={href}
        aria-label={label}
        className={cn(base, "text-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:text-brand-green")}
      >
        {children}
      </a>
    </IconTip>
  );
}

export function getColumns(onView: (row: DomainRow) => void): ColumnDef<DomainRow>[] {
  return [
    {
      id: "domain",
      header: "Domain",
      accessorKey: "domain",
      cell: ({ row }) => <span className="font-medium whitespace-nowrap">{row.original.domain}</span>,
    },
    dateColumn("resellerExpiry", "Reseller Expiry", (r) => r.resellerExpiry),
    dateColumn("whmcsDomainDue", "WHMCS Domain Due", (r) => r.whmcsDomainDue),
    textColumn("ownerName", "Owner"),
    textColumn("company", "Company"),
    {
      id: "invoice",
      header: "Invoice",
      accessorFn: (r) => r.invoiceId,
      sortUndefined: "last",
      cell: ({ row }) => {
        const { invoiceNumber, invoiceStatus } = row.original;
        if (!invoiceNumber) return <Dash />;
        const label = `Invoice #${invoiceNumber} — ${invoiceStatus || "Unknown"}`;
        return (
          <IconTip label={label}>
            <span tabIndex={0} aria-label={label} className="inline-flex items-center gap-1.5 rounded-sm tabular-nums whitespace-nowrap focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <span className={cn("size-2 rounded-full", invoiceDot(invoiceStatus))} aria-hidden />#{invoiceNumber}
            </span>
          </IconTip>
        );
      },
    },
    {
      id: "hosting",
      header: "Hosting",
      accessorFn: (r) => HOSTING_RANK[hostingState(r)],
      cell: ({ row }) => {
        const state = hostingState(row.original);
        const label = hostingLabel(row.original);
        return (
          <IconTip label={label}>
            <span role="img" aria-label={label} tabIndex={0} className="inline-grid size-7 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <span className={cn("size-3 rounded-full ring-2 ring-background", HOSTING_DOT[state])} />
            </span>
          </IconTip>
        );
      },
    },
    {
      id: "status",
      header: "Status",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex gap-1">
          {rowBadges(row.original).map((b) => (
            <StatusIcon key={b.kind + b.label} kind={b.kind} label={b.label} />
          ))}
        </div>
      ),
    },
    {
      id: "contact",
      header: "Contact",
      enableSorting: false,
      cell: ({ row }) => {
        const { phone, email } = row.original;
        return (
          <div className="flex gap-0.5">
            <ContactIcon href={phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : undefined} label={phone ? `Call ${phone}` : ""} missing="No phone">
              <PhoneIcon className="size-4" aria-hidden />
            </ContactIcon>
            <ContactIcon href={email ? `mailto:${email}` : undefined} label={email ? `Email ${email}` : ""} missing="No email">
              <MailIcon className="size-4" aria-hidden />
            </ContactIcon>
          </div>
        );
      },
    },
    {
      id: "view",
      header: () => <span className="sr-only">Details</span>,
      enableSorting: false,
      cell: ({ row }) => (
        <IconTip label="View details">
          <button
            type="button"
            onClick={() => onView(row.original)}
            aria-label={`View details for ${row.original.domain}`}
            className="inline-grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <EyeIcon className="size-4" aria-hidden />
          </button>
        </IconTip>
      ),
    },
  ];
}
