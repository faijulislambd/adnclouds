"use client";

import { MailIcon, PhoneIcon } from "lucide-react";
import type { ReactNode } from "react";
import { hostingLabel } from "@/components/expiring/columns";
import { StatusBadge } from "@/components/status-badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatDhaka } from "@/lib/dates";
import { hostingState, rowBadges } from "@/lib/status";
import type { DomainRow } from "@/lib/types";
import { cn } from "@/lib/utils";

function Field({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <div className="grid gap-0.5">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm break-words">{children || <span className="text-muted-foreground">—</span>}</dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 rounded-lg border bg-card p-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</dl>
    </section>
  );
}

const date = (iso?: string) => (iso ? <span className="tabular-nums">{formatDhaka(iso)}</span> : undefined);

export function DomainDetailsDialog({ row, onOpenChange }: { row: DomainRow | null; onOpenChange: (open: boolean) => void }) {
  const state = row ? hostingState(row) : "none";
  return (
    <Dialog open={!!row} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        {row && (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg break-all">{row.domain}</DialogTitle>
              <DialogDescription asChild>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {rowBadges(row).map((b) => (
                    <StatusBadge key={b.kind + b.label} kind={b.kind} label={b.kind === "whmcsStatus" ? `WHMCS: ${b.label}` : b.label} />
                  ))}
                </div>
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-3">
              <Section title="Registry (reseller)">
                <Field label="Expiry">{date(row.resellerExpiry)}</Field>
                <Field label="Order status">{row.resellerStatus}</Field>
                <Field label="In reseller account">{row.inReseller ? "Yes" : row.externalRegistrar ? "No — external registrar" : "No"}</Field>
              </Section>

              <Section title="Billing (WHMCS)">
                <Field label="Domain next due">{date(row.whmcsDomainDue)}</Field>
                <Field label="Domain status">{row.whmcsStatus}</Field>
                <Field label="Invoice">{row.invoiceNumber && `#${row.invoiceNumber} — ${row.invoiceStatus || "Unknown"}`}</Field>
                <Field label="Owner">{row.ownerName}</Field>
                <Field label="Company">{row.company}</Field>
                <Field label="Phone">
                  {row.phone && (
                    <a className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline" href={`tel:${row.phone.replace(/[^\d+]/g, "")}`}>
                      <PhoneIcon className="size-3.5" aria-hidden />
                      {row.phone}
                    </a>
                  )}
                </Field>
                <Field label="Email">
                  {row.email && (
                    <a className="inline-flex items-center gap-1.5 break-all underline-offset-4 hover:underline" href={`mailto:${row.email}`}>
                      <MailIcon className="size-3.5" aria-hidden />
                      {row.email}
                    </a>
                  )}
                </Field>
              </Section>

              <Section title="Hosting">
                <Field label="Package">
                  <span className="inline-flex items-center gap-2">
                    <span
                      aria-hidden
                      className={cn(
                        "size-2.5 rounded-full",
                        state === "active" ? "bg-success" : state === "expired" ? "bg-destructive" : "bg-muted-foreground/35",
                      )}
                    />
                    {state === "none" ? "No hosting" : row.hostingPackage}
                  </span>
                </Field>
                <Field label="Status">{row.hostingStatus}</Field>
                <Field label="Next due">{date(row.hostingDue)}</Field>
                <Field label="Summary">{hostingLabel(row)}</Field>
              </Section>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
