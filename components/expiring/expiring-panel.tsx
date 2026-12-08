"use client";

import { AlertTriangleIcon, RotateCwIcon, XIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ExpiringFilters, type PeriodFilter } from "@/components/expiring/expiring-filters";
import { ExpiringTable } from "@/components/expiring/expiring-table";
import { Button } from "@/components/ui/button";
import { getJson } from "@/lib/api-client";
import { dayRange, dhakaNow, monthRange } from "@/lib/dates";
import { normalizeDomain } from "@/lib/domain";
import { DEFAULT_WHMCS_STATUSES, WHMCS_STATUSES } from "@/lib/status";
import type { RowsResponse } from "@/lib/types";

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const KNOWN_STATUSES: readonly string[] = WHMCS_STATUSES;

type Request = { url: string; filename: string; empty: string } | null;

function buildRequest(period: PeriodFilter, search: string | null): Request {
  if (search) {
    const q = normalizeDomain(search);
    return {
      url: `/api/domain?q=${encodeURIComponent(q)}`,
      filename: `domain-search-${q}.csv`,
      empty: `No match for ${q} in WHMCS or the reseller`,
    };
  }
  if (period.custom) {
    const { from, to } = period.range ?? {};
    if (!from || !to) return null;
    const r = dayRange(from, to);
    return {
      url: `/api/expiring?start=${r.start}&end=${r.end}`,
      filename: `expiring-domains-${ymd(from)}_to_${ymd(to)}.csv`,
      empty: "No domains expire in this date range",
    };
  }
  const r = monthRange(period.year, period.month);
  return {
    url: `/api/expiring?start=${r.start}&end=${r.end}`,
    filename: `expiring-domains-${period.year}-${pad(period.month)}.csv`,
    empty: "No domains expire in this month",
  };
}

export function ExpiringPanel() {
  const [now] = useState(dhakaNow);
  const [period, setPeriod] = useState<PeriodFilter>({ year: now.year, month: now.month, custom: false });
  const [statuses, setStatuses] = useState<string[]>(DEFAULT_WHMCS_STATUSES);
  const [search, setSearch] = useState<string | null>(null);
  const [data, setData] = useState<RowsResponse>({ rows: [], warnings: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [warningsDismissed, setWarningsDismissed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const request = useMemo(() => buildRequest(period, search), [period, search]);

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading flag for the fetch this effect starts
    setLoading(true);
    setError(null);
    getJson<RowsResponse>(request.url, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(res?.rows)) throw new Error("Unexpected response from the server. Please try again.");
        setError(null);
        setData({ rows: res.rows, warnings: Array.isArray(res.warnings) ? res.warnings : [] });
        setWarningsDismissed(false);
        (res.warnings ?? []).forEach((w) => toast.warning(w));
      })
      .catch((err: Error) => {
        if (err.name === "AbortError" || controller.signal.aborted) return;
        setError(err.message);
        setData({ rows: [], warnings: [] });
        toast.error(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [request, reloadKey]);

  const visibleRows = useMemo(
    () =>
      data.rows.filter(
        (r) => !r.inWhmcs || !r.whmcsStatus || !KNOWN_STATUSES.includes(r.whmcsStatus) || statuses.includes(r.whmcsStatus),
      ),
    [data.rows, statuses],
  );

  const waitingForRange = !request;

  return (
    <div className="grid min-w-0 gap-5">
      <ExpiringFilters
        period={period}
        onPeriodChange={setPeriod}
        currentYear={now.year}
        statuses={statuses}
        onStatusesChange={setStatuses}
        activeSearch={search}
        onSearch={setSearch}
        onClearSearch={() => setSearch(null)}
      />

      {!warningsDismissed && data.warnings.length > 0 && !loading && (
        <div role="status" className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning-soft p-4 text-sm text-warning">
          <AlertTriangleIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
          <ul className="flex-1 grid gap-1">
            {data.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setWarningsDismissed(true)}
            className="rounded p-0.5 hover:bg-warning/10 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            aria-label="Dismiss warnings"
          >
            <XIcon className="size-4" aria-hidden />
          </button>
        </div>
      )}

      {waitingForRange ? (
        <p className="rounded-xl border bg-card p-10 text-center text-sm text-muted-foreground">
          Pick a start and end date, then press Apply, to load domains for a custom range.
        </p>
      ) : error && !loading ? (
        <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-destructive/40 bg-card p-10 text-center">
          <AlertTriangleIcon className="size-8 text-destructive" aria-hidden />
          <p className="font-medium">Could not load domains</p>
          <p className="max-w-lg text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" onClick={() => setReloadKey((k) => k + 1)}>
            <RotateCwIcon aria-hidden /> Retry
          </Button>
        </div>
      ) : (
        <ExpiringTable
          rows={visibleRows}
          loading={loading}
          emptyMessage={request.empty}
          exportFilename={request.filename}
          totalBeforeFilter={data.rows.length}
        />
      )}
    </div>
  );
}
