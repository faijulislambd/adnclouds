"use client";

import { format } from "date-fns";
import { CalendarIcon, CheckIcon, ChevronsUpDownIcon, FilterIcon, SearchIcon, XIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Command, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { DEFAULT_WHMCS_STATUSES, WHMCS_STATUSES } from "@/lib/status";

export type PeriodFilter = { year: number; month: number; custom: boolean; range?: DateRange };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function ExpiringFilters({
  period,
  onPeriodChange,
  currentYear,
  statuses,
  onStatusesChange,
  activeSearch,
  onSearch,
  onClearSearch,
}: {
  period: PeriodFilter;
  onPeriodChange: (p: PeriodFilter) => void;
  currentYear: number;
  statuses: string[];
  onStatusesChange: (s: string[]) => void;
  activeSearch: string | null;
  onSearch: (q: string) => void;
  onClearSearch: () => void;
}) {
  const [query, setQuery] = useState(activeSearch ?? "");
  const [rangeOpen, setRangeOpen] = useState(false);
  // The calendar edits a draft; the period (and the fetch) only changes on Apply,
  // so the first click of a range doesn't trigger a one-day load.
  const [draft, setDraft] = useState<DateRange | undefined>(period.range);
  const applyRange = () => {
    if (!draft?.from) return;
    onPeriodChange({ ...period, range: { from: draft.from, to: draft.to ?? draft.from } });
    setRangeOpen(false);
  };
  const years = Array.from({ length: 7 }, (_, i) => currentYear - 3 + i);
  const searching = activeSearch !== null;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim()) onSearch(query.trim());
  };

  const toggleStatus = (s: string) =>
    onStatusesChange(statuses.includes(s) ? statuses.filter((x) => x !== s) : [...statuses, s]);

  const rangeLabel = period.range?.from && period.range.to
    ? `${format(period.range.from, "dd MMM yyyy")} – ${format(period.range.to, "dd MMM yyyy")}`
    : "Pick a date range";
  const draftLabel = draft?.from
    ? draft.to && draft.to.getTime() !== draft.from.getTime()
      ? `${format(draft.from, "dd MMM yyyy")} – ${format(draft.to, "dd MMM yyyy")}`
      : `${format(draft.from, "dd MMM yyyy")} – pick an end date (or Apply for one day)`
    : "Click a start date";

  return (
    <div className="grid gap-4 rounded-xl border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-end gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor="filter-year">Year</Label>
          <Select
            value={String(period.year)}
            onValueChange={(v) => onPeriodChange({ ...period, year: Number(v) })}
            disabled={period.custom || searching}
          >
            <SelectTrigger id="filter-year" className="w-28 data-[size=default]:h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {years.map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="filter-month">Month</Label>
          <Select
            value={String(period.month)}
            onValueChange={(v) => onPeriodChange({ ...period, month: Number(v) })}
            disabled={period.custom || searching}
          >
            <SelectTrigger id="filter-month" className="w-40 data-[size=default]:h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((m, i) => (
                <SelectItem key={m} value={String(i + 1)}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex h-10 items-center gap-2">
          <Switch
            id="filter-custom"
            checked={period.custom}
            onCheckedChange={(custom) => {
              onPeriodChange({ ...period, custom });
              if (custom) setRangeOpen(true);
            }}
            disabled={searching}
          />
          <Label htmlFor="filter-custom">Custom range</Label>
        </div>

        {period.custom && (
          <div className="grid gap-1.5">
            <Label htmlFor="filter-range">Date range</Label>
            <Popover
              open={rangeOpen}
              onOpenChange={(open) => {
                setRangeOpen(open);
                if (open) setDraft(period.range);
              }}
            >
              <PopoverTrigger asChild>
                <Button id="filter-range" variant="outline" className="h-10 min-w-64 justify-start font-normal" disabled={searching}>
                  <CalendarIcon aria-hidden />
                  {rangeLabel}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="range"
                  numberOfMonths={2}
                  defaultMonth={period.range?.from ?? new Date(period.year, period.month - 1, 1)}
                  selected={draft}
                  onSelect={setDraft}
                  autoFocus
                />
                <div className="flex items-center justify-between gap-3 border-t p-3">
                  <p className="text-xs text-muted-foreground" aria-live="polite">{draftLabel}</p>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setDraft(undefined)}>
                      Clear
                    </Button>
                    <Button size="sm" onClick={applyRange} disabled={!draft?.from}>
                      Apply
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        )}

        <div className="grid gap-1.5">
          <Label id="status-label">WHMCS status</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" role="combobox" aria-labelledby="status-label" className="h-10 min-w-48 justify-between font-normal">
                <span className="inline-flex items-center gap-2">
                  <FilterIcon aria-hidden />
                  {statuses.length === WHMCS_STATUSES.length
                    ? "All statuses"
                    : statuses.length === 1
                      ? statuses[0]
                      : statuses.length === 0
                        ? "None selected"
                        : `${statuses.length} selected`}
                </span>
                <ChevronsUpDownIcon className="opacity-60" aria-hidden />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-60 p-0" align="start">
              <Command>
                <CommandList>
                  <CommandGroup>
                    {WHMCS_STATUSES.map((s) => (
                      <CommandItem key={s} value={s} onSelect={() => toggleStatus(s)}>
                        <CheckIcon className={statuses.includes(s) ? "opacity-100" : "opacity-0"} aria-hidden />
                        {s}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
              <div className="flex justify-between border-t p-2">
                <Button variant="ghost" size="sm" onClick={() => onStatusesChange(DEFAULT_WHMCS_STATUSES)}>
                  Reset
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onStatusesChange([...WHMCS_STATUSES])}>
                  Select all
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <form onSubmit={submit} className="flex flex-wrap items-end gap-2" role="search">
        <div className="grid min-w-64 flex-1 gap-1.5">
          <Label htmlFor="domain-search">Find a specific domain</Label>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              id="domain-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="example.com — searches WHMCS and the reseller directly"
              className="h-10 pl-9"
              autoComplete="off"
              spellCheck={false}
            />
          </div>
        </div>
        <Button type="submit" size="lg" className="h-10" disabled={!query.trim()}>
          Search
        </Button>
        {searching && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-10"
            onClick={() => {
              setQuery("");
              onClearSearch();
            }}
          >
            <XIcon aria-hidden /> Clear search
          </Button>
        )}
      </form>
      {searching && (
        <p className="text-sm text-muted-foreground">
          Showing results for <span className="font-medium text-foreground">{activeSearch}</span>. The date filter is ignored while searching.
        </p>
      )}
    </div>
  );
}
