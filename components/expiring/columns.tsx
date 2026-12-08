"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { StatusBadge } from "@/components/status-badge";
import { formatDhaka } from "@/lib/dates";
import { rowBadges } from "@/lib/status";
import type { DomainRow } from "@/lib/types";

const time = (iso?: string) => (iso ? Date.parse(iso) : undefined);

const Dash = () => <span className="text-muted-foreground" aria-label="Not available">—</span>;

function DateCell({ iso }: { iso?: string }) {
  return iso ? <span className="tabular-nums whitespace-nowrap">{formatDhaka(iso)}</span> : <Dash />;
}

function TextCell({ value, className }: { value?: string; className?: string }) {
  return value ? <span className={className}>{value}</span> : <Dash />;
}

const dateColumn = (id: string, header: string, pick: (r: DomainRow) => string | undefined): ColumnDef<DomainRow> => ({
  id,
  header,
  accessorFn: (r) => time(pick(r)),
  sortUndefined: "last",
  cell: ({ row }) => <DateCell iso={pick(row.original)} />,
});

const textColumn = (id: keyof DomainRow & string, header: string, className?: string): ColumnDef<DomainRow> => ({
  id,
  header,
  accessorFn: (r) => (r[id] as string | undefined)?.toLowerCase(),
  sortUndefined: "last",
  cell: ({ row }) => <TextCell value={row.original[id] as string | undefined} className={className} />,
});

export const columns: ColumnDef<DomainRow>[] = [
  {
    id: "domain",
    header: "Domain",
    accessorKey: "domain",
    cell: ({ row }) => <span className="font-medium whitespace-nowrap">{row.original.domain}</span>,
  },
  dateColumn("resellerExpiry", "Reseller Expiry", (r) => r.resellerExpiry),
  dateColumn("deletionDate", "Deletion Date", (r) => r.deletionDate),
  dateColumn("whmcsDomainDue", "WHMCS Domain Due", (r) => r.whmcsDomainDue),
  textColumn("ownerName", "Owner"),
  {
    id: "phone",
    header: "Phone",
    accessorFn: (r) => r.phone,
    sortUndefined: "last",
    cell: ({ row }) =>
      row.original.phone ? (
        <a className="whitespace-nowrap tabular-nums underline-offset-4 hover:underline" href={`tel:${row.original.phone.replace(/[^\d+]/g, "")}`}>
          {row.original.phone}
        </a>
      ) : (
        <Dash />
      ),
  },
  {
    id: "email",
    header: "Email",
    accessorFn: (r) => r.email?.toLowerCase(),
    sortUndefined: "last",
    cell: ({ row }) =>
      row.original.email ? (
        <a className="whitespace-nowrap underline-offset-4 hover:underline" href={`mailto:${row.original.email}`}>
          {row.original.email}
        </a>
      ) : (
        <Dash />
      ),
  },
  {
    id: "hostingPackage",
    header: "Hosting Package",
    accessorFn: (r) => r.hostingPackage?.toLowerCase(),
    sortUndefined: "last",
    cell: ({ row }) => {
      const { hostingPackage, hostingStatus } = row.original;
      if (!hostingPackage) return <Dash />;
      return (
        <span>
          {hostingPackage}
          {hostingStatus && hostingStatus !== "Active" && (
            <span className="block text-xs text-muted-foreground">{hostingStatus}</span>
          )}
        </span>
      );
    },
  },
  dateColumn("hostingDue", "Hosting Due", (r) => r.hostingDue),
  {
    id: "status",
    header: "Status",
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1">
        {rowBadges(row.original).map((b) => (
          <StatusBadge key={b.kind + b.label} kind={b.kind} label={b.label} />
        ))}
      </div>
    ),
  },
];
