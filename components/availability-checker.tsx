"use client";

import { CheckIcon, ChevronsUpDownIcon, Loader2Icon, SearchIcon, XIcon } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { getJson } from "@/lib/api-client";
import { splitNameAndTld } from "@/lib/domain";
import type { QuotedPrice } from "@/lib/pricing";
import type { BadgeKind } from "@/lib/status";
import { DEFAULT_TLDS, SUPPORTED_TLDS } from "@/lib/tlds";

type Result = {
  domain: string;
  tld: string;
  status: Extract<BadgeKind, "available" | "regthroughus" | "regthroughothers" | "unknown">;
  price?: QuotedPrice;
};

const ACTION_LABEL: Record<QuotedPrice["action"], string> = { register: "Register", renew: "Renew", transfer: "Transfer" };
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const bdt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

function PriceTag({ price }: { price: QuotedPrice }) {
  return (
    <span className="flex flex-col items-end leading-tight">
      <span className="text-[11px] text-muted-foreground">{ACTION_LABEL[price.action]} / 1 yr</span>
      <span className="text-sm font-semibold tabular-nums">
        {usd.format(price.usd)} <span className="text-muted-foreground">·</span> ৳{bdt.format(price.bdt)}
      </span>
    </span>
  );
}

export function AvailabilityChecker() {
  const [name, setName] = useState("");
  const [tlds, setTlds] = useState<string[]>(DEFAULT_TLDS);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Result[] | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [filter, setFilter] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);

  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase().replace(/^./, "");
    return (results ?? []).filter(
      (r) => (!availableOnly || r.status === "available") && (!q || r.domain.includes(q) || r.tld.startsWith(q)),
    );
  }, [results, filter, availableOnly]);
  const availableCount = results?.filter((r) => r.status === "available").length ?? 0;

  const toggle = (tld: string) =>
    setTlds((cur) => (cur.includes(tld) ? cur.filter((t) => t !== tld) : [...cur, tld]));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const { name: bare, tld } = splitNameAndTld(name, [...SUPPORTED_TLDS]);
    if (!bare) {
      toast.error("Enter a domain name to check.");
      return;
    }
    const all = [...new Set([...tlds, ...(tld ? [tld] : [])])];
    if (!all.length) {
      toast.error("Choose at least one TLD.");
      return;
    }
    const qs = new URLSearchParams({ name: bare });
    all.forEach((t) => qs.append("tlds", t));
    setLoading(true);
    setPendingCount(all.length);
    try {
      const data = await getJson<{ results: Result[]; warnings?: string[] }>(`/api/availability?${qs}`);
      setResults(data.results);
      data.warnings?.forEach((w) => toast.warning(w));
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
      <Card>
        <CardHeader>
          <CardTitle>Check availability</CardTitle>
          <CardDescription>Look up one name across several TLDs in the reseller registry.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="domain-name">Domain name</Label>
              <Input
                id="domain-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. adndiginet"
                autoComplete="off"
                spellCheck={false}
                className="h-10"
              />
              <p className="text-xs text-muted-foreground">Typing a full domain (example.com.bd) adds its TLD automatically.</p>
            </div>

            <div className="grid gap-2">
              <Label id="tld-label">TLDs</Label>
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    aria-labelledby="tld-label"
                    className="h-10 justify-between font-normal"
                  >
                    {tlds.length ? `${tlds.length} selected` : "Choose TLDs"}
                    <ChevronsUpDownIcon className="opacity-60" aria-hidden />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
                  <Command>
                    <CommandInput placeholder={`Search ${SUPPORTED_TLDS.length} TLDs…`} />
                    <CommandList>
                      <CommandEmpty>No TLD found.</CommandEmpty>
                      <CommandGroup>
                        {SUPPORTED_TLDS.map((tld) => (
                          <CommandItem key={tld} value={tld} onSelect={() => toggle(tld)}>
                            <CheckIcon className={tlds.includes(tld) ? "opacity-100" : "opacity-0"} aria-hidden />.{tld}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                  <div className="flex justify-between border-t p-2">
                    <Button type="button" variant="ghost" size="sm" onClick={() => setTlds(DEFAULT_TLDS)}>
                      Defaults
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setTlds([])}>
                      Clear
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
              {tlds.length > 0 && (
                <ul className="flex flex-wrap gap-1.5" aria-label="Selected TLDs">
                  {tlds.map((tld) => (
                    <li key={tld}>
                      <button
                        type="button"
                        onClick={() => toggle(tld)}
                        className="inline-flex h-7 items-center gap-1 rounded-full border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        aria-label={`Remove .${tld}`}
                      >
                        .{tld}
                        <XIcon className="size-3" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <Button type="submit" size="lg" className="h-10" disabled={loading}>
              {loading ? <Loader2Icon className="animate-spin" aria-hidden /> : <SearchIcon aria-hidden />}
              {loading ? "Checking…" : "Check"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card aria-live="polite" aria-busy={loading}>
        <CardHeader>
          <CardTitle>Results</CardTitle>
          <CardDescription>
            “Registered through us” means the domain is in our reseller account. Prices are per year, shown when the
            reseller lists one.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <ul className="divide-y">
              {Array.from({ length: pendingCount || 4 }, (_, i) => (
                <li key={i} className="flex items-center justify-between py-3">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-6 w-32 rounded-full" />
                </li>
              ))}
            </ul>
          ) : results ? (
            <div className="grid gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-48 flex-1">
                  <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                  <Input
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    placeholder="Filter results, e.g. .in or co"
                    aria-label="Filter results"
                    className="h-9 pl-9"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Switch id="available-only" checked={availableOnly} onCheckedChange={setAvailableOnly} />
                  <Label htmlFor="available-only">Available only ({availableCount})</Label>
                </div>
              </div>
              {shown.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">No results match this filter.</p>
              ) : (
                <ul className="divide-y">
                  {shown.map((r) => (
                    <li key={r.domain} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                      <span className="min-w-0 flex-1 font-medium break-all">{r.domain}</span>
                      {r.price && <PriceTag price={r.price} />}
                      <StatusBadge kind={r.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">Enter a name and press Check to see results.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
