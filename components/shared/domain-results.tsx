"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { CircleAlert, LoaderCircle, Phone, Plus, Search, SearchX, ShoppingCart } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { BATCH, formatBdt, isPinned, normalise, parseSearch, PINNED_TLDS, type DomainRow, type SearchError, type SearchResponse } from "@/lib/domain";
import { SUPPORT_PHONE, SUPPORT_PHONE_TEL, domainRegisterUrl } from "@/lib/site";
import type { Version } from "@/lib/version";
import { cn } from "@/lib/utils";
import { cta } from "./cta";

/* ── The extensions we sell, loaded once per visit (names only, from our own route) ── */
let tldList: Promise<string[]> | null = null;
export function loadTlds() {
  tldList ??= fetch("/api/domains/tlds")
    .then((r) => (r.ok ? (r.json() as Promise<{ tlds: string[] }>) : Promise.reject(new Error(String(r.status)))))
    .then((d) => d.tlds)
    .catch((e: unknown) => {
      tldList = null;
      throw e;
    });
  return tldList;
}

/** Checks a search before the modal opens. Without the list of extensions the server checks it instead. */
export async function checkSearch(raw: string): Promise<{ error: string } | { ok: true }> {
  const known = await loadTlds().catch(() => null);
  if (!known) return raw.trim() ? { ok: true } : { error: "Enter a name to search, for example mybrand." };
  const parsed = parseSearch(raw, new Set(known));
  return "error" in parsed ? parsed : { ok: true };
}

/** Each version's skin. The structure is the same everywhere. */
const skins: Record<Version, { radius: string; inner: string; font?: string; popup?: string }> = {
  v1: { radius: "sm:rounded-3xl", inner: "rounded-xl" },
  v2: { radius: "sm:rounded-lg", inner: "rounded-md", font: "font-mono" },
  v3: { radius: "sm:rounded-none", inner: "rounded-none", popup: "dark scheme-dark" },
  v4: { radius: "sm:rounded-lg", inner: "rounded-md" },
  v5: { radius: "sm:rounded-[28px]", inner: "rounded-full" },
  v6: { radius: "sm:rounded-3xl", inner: "rounded-xl" },
};

type Batch = { tlds: string[]; rows: DomainRow[] | null; failed?: boolean };
type View =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; sld: string; typedTld: string | null; first: DomainRow[] };

async function fetchSearch(q: string, tlds?: string[]): Promise<SearchResponse> {
  const params = new URLSearchParams({ q });
  if (tlds) params.set("tlds", tlds.join(","));
  const res = await fetch(`/api/domains/search?${params}`);
  const data = (await res.json().catch(() => ({ error: "" }))) as SearchResponse | SearchError;
  if ("error" in data) throw new Error(data.error || "Domain search is unavailable right now.");
  return data;
}

/** How many extensions one "Show more" press loads: three batches of 20, fetched at the same time. */
const MORE = BATCH * 3;

/**
 * Search results in a modal: .bd and .com.bd pinned first (no price, no status), then the extension the visitor
 * typed, then the top extensions, then more on request. Every answer comes from our Reseller API.
 */
export function DomainResults({ version, query, open, onOpenChange, onSearch }: {
  version: Version;
  query: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** A new search from inside the modal. */
  onSearch: (query: string) => void;
}) {
  const skin = skins[version];
  const id = useId();
  const [view, setView] = useState<View>({ kind: "loading" });
  const [batches, setBatches] = useState<Batch[]>([]);
  const [again, setAgain] = useState(query);
  const [againError, setAgainError] = useState("");
  const [exhausted, setExhausted] = useState(false);
  const latest = useRef(0);

  /** Fetches the first view. Its answer arrives later, so state is only ever set once it does. */
  const load = useCallback((q: string) => {
    const request = ++latest.current;
    fetchSearch(q).then(
      (data) => request === latest.current && setView({ kind: "ready", sld: data.sld, typedTld: data.typedTld, first: data.results }),
      (e: unknown) => request === latest.current && setView({ kind: "error", message: e instanceof Error && e.message ? e.message : "Domain search is unavailable right now." }),
    );
  }, []);

  /** Runs the same search again (Try again, or Search again with the same text). */
  const rerun = (q: string) => {
    setView({ kind: "loading" });
    setBatches([]);
    setExhausted(false);
    load(q);
  };

  // Each search mounts a fresh modal (the parent keys it by search), so this runs once per search.
  useEffect(() => {
    if (query) load(query);
  }, [query, load]);

  const shown = new Set<string>(view.kind === "ready" ? [...PINNED_TLDS, ...view.first.map((r) => r.tld), ...batches.flatMap((b) => b.tlds)] : []);

  async function showMore() {
    if (view.kind !== "ready") return;
    const request = latest.current;
    const all = await loadTlds().catch(() => null);
    if (!all || request !== latest.current) return;
    const rest = all.filter((t) => !shown.has(t)).sort();
    const next = rest.slice(0, MORE);
    if (rest.length <= MORE) setExhausted(true);
    const fresh: Batch[] = [];
    for (let i = 0; i < next.length; i += BATCH) fresh.push({ tlds: next.slice(i, i + BATCH), rows: null });
    setBatches((b) => [...b, ...fresh]);
    // Each batch appears as soon as it answers, in its own place, so the list stays in alphabetical order.
    await Promise.all(
      fresh.map(async (batch) => {
        let done: Batch;
        try {
          done = { ...batch, rows: (await fetchSearch(view.sld, batch.tlds)).results };
        } catch {
          done = { ...batch, rows: [], failed: true };
        }
        if (request === latest.current) setBatches((b) => b.map((x) => (x.tlds === batch.tlds ? done : x)));
      }),
    );
  }

  async function searchAgain(e: React.FormEvent) {
    e.preventDefault();
    const check = await checkSearch(again);
    if ("error" in check) {
      setAgainError(check.error);
      return;
    }
    setAgainError("");
    if (again === query) rerun(again);
    else onSearch(again);
  }

  const title = view.kind === "ready" ? (view.typedTld ? `${view.sld}.${view.typedTld}` : view.sld) : query;
  const remaining = view.kind === "ready" && !exhausted;
  const moreLoading = batches.some((b) => !b.rows);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-version={version}
        className={cn(
          "flex flex-col gap-0 overflow-hidden bg-background p-0 text-base text-foreground",
          // A full-screen sheet on phones, a centred panel from 640px.
          "max-sm:inset-0 max-sm:h-dvh max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:ring-0",
          "sm:h-[min(86svh,880px)] sm:max-w-[760px]",
          skin.radius,
          skin.font,
          skin.popup,
        )}
      >
        <header className="border-b border-border px-5 pt-5 pb-4 sm:px-7 sm:pt-6">
          <DialogTitle className="pr-10 font-heading text-xl leading-tight font-bold break-all text-foreground sm:text-2xl">
            Results for <span className="text-primary">{title}</span>
          </DialogTitle>
          <DialogDescription className="mt-1 text-sm text-muted-foreground">Live availability from ADN DigiNet. To buy, call us and we register it for you.</DialogDescription>
          <form noValidate onSubmit={searchAgain} role="search" aria-label="Search again" className="mt-4 flex gap-2">
            <label htmlFor={`${id}-again`} className="sr-only">Search again</label>
            <input
              id={`${id}-again`}
              type="text"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              value={again}
              onChange={(e) => {
                setAgain(e.target.value);
                setAgainError("");
              }}
              placeholder="Search again"
              aria-invalid={!!againError}
              aria-describedby={againError ? `${id}-again-error` : undefined}
              className={cn("h-11 min-w-0 flex-1 border bg-background px-3.5 text-base text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring", againError ? "border-destructive" : "border-field-border", skin.inner)}
            />
            <button type="submit" className={cta("solid", cn("h-11 shrink-0 px-4", skin.inner))}><Search aria-hidden /><span className="max-sm:sr-only">Search</span></button>
          </form>
          {againError && <p id={`${id}-again-error`} role="alert" className="mt-2 flex items-start gap-2 text-sm font-medium text-destructive"><CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />{againError}</p>}
        </header>

        {/* Its own scroll area: native, thin, and left alone by the page's smooth scrolling. */}
        <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 [scrollbar-color:var(--field-border)_transparent] [scrollbar-width:thin] sm:px-7">
          {view.kind === "error" ? (
            <State icon={CircleAlert} tone="text-destructive" title="We couldn't check that name right now" body={view.message} inner={skin.inner}>
              <button type="button" onClick={() => rerun(query)} className={cta("outline", skin.inner)}>Try again</button>
              <CallButton inner={skin.inner} />
            </State>
          ) : (
            <div aria-live="polite" aria-busy={view.kind === "loading" || moreLoading}>
              <ul aria-label="Bangladesh extensions" className="grid gap-2">
                {PINNED_TLDS.map((t) => (
                  <PinnedRow key={t} domain={`${view.kind === "ready" ? view.sld : normalise(query).split(".")[0]}.${t}`} yours={view.kind === "ready" && view.typedTld === t} inner={skin.inner} />
                ))}
              </ul>
              {view.kind === "loading" ? (
                <ul aria-label="Checking" className="mt-2 grid gap-2">
                  {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} inner={skin.inner} />)}
                </ul>
              ) : view.first.length === 0 ? (
                <State icon={SearchX} tone="text-muted-foreground" title="No other extensions to show" body="The domain service didn't return any extensions for this name. Call us and we'll check it for you." inner={skin.inner}>
                  <CallButton inner={skin.inner} />
                </State>
              ) : (
                <>
                  <ul aria-label="Results" className="mt-2 grid gap-2">
                    {view.first.map((r) => <Row key={r.tld} row={r} yours={r.tld === view.typedTld && !isPinned(view.typedTld)} inner={skin.inner} />)}
                    {batches.map((b) => (b.rows ? b.rows.map((r) => <Row key={r.tld} row={r} inner={skin.inner} />) : b.tlds.map((t) => <Skeleton key={t} inner={skin.inner} label={`${view.sld}.${t}`} />)))}
                  </ul>
                  {batches.some((b) => b.failed) && <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><CircleAlert aria-hidden className="size-4 text-destructive" />Some extensions couldn&apos;t be checked. Try again in a moment.</p>}
                  {remaining && (
                    <div className="mt-4 flex justify-center pb-2">
                      <button type="button" onClick={() => void showMore()} disabled={moreLoading} className={cta("outline", cn("min-w-52", skin.inner))}>
                        {moreLoading ? <LoaderCircle aria-hidden className="animate-spin" /> : <Plus aria-hidden />}
                        {moreLoading ? "Checking…" : "Show more extensions"}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CallButton({ inner, domain, className }: { inner: string; domain?: string; className?: string }) {
  return (
    <a href={SUPPORT_PHONE_TEL} className={cta("solid", cn("whitespace-nowrap", inner, className))}>
      <Phone aria-hidden />To inquire, call {SUPPORT_PHONE}
      {domain && <span className="sr-only"> about {domain}</span>}
    </a>
  );
}

/** Free names (everything but .bd and .com.bd) are bought in the portal's cart, with the name filled in. */
function RegisterButton({ inner, domain }: { inner: string; domain: string }) {
  return (
    <a href={domainRegisterUrl(domain)} className={cta("solid", cn("whitespace-nowrap", inner))}>
      <ShoppingCart aria-hidden />Register<span className="sr-only"> {domain}</span>
    </a>
  );
}

function Name({ domain }: { domain: string }) {
  const dot = domain.indexOf(".");
  return <span className="font-mono text-base font-bold break-all sm:text-lg">{domain.slice(0, dot)}<span className="text-primary">{domain.slice(dot)}</span></span>;
}

const YourSearch = () => <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">Your search</span>;

function PinnedRow({ domain, yours, inner }: { domain: string; yours: boolean; inner: string }) {
  return (
    <li className={cn("flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2.5 border-2 border-primary/50 bg-accent px-4 py-3 text-accent-foreground", yours && "border-primary", inner === "rounded-full" ? "rounded-3xl" : inner)}>
      <p className="flex min-w-0 flex-1 basis-56 flex-wrap items-center gap-x-3 gap-y-1.5">
        <Name domain={domain} />
        <span className="rounded-full border border-primary/40 bg-background px-2.5 py-0.5 text-xs font-semibold text-foreground">Bangladesh</span>
        {yours && <YourSearch />}
      </p>
      <CallButton inner={inner} domain={domain} />
    </li>
  );
}

const pill = {
  available: { text: "Available", className: "bg-success-tint text-primary ring-1 ring-primary/30" },
  regthroughus: { text: "Registered (with us)", className: "bg-muted text-muted-foreground" },
  regthroughothers: { text: "Taken", className: "bg-muted text-muted-foreground" },
  unknown: { text: "Checked at checkout", className: "bg-card text-foreground ring-1 ring-border" },
} as const;

function Row({ row, yours = false, inner }: { row: DomainRow; yours?: boolean; inner: string }) {
  const p = pill[row.status];
  const buy = row.status === "available" || row.status === "unknown";
  return (
    <li className={cn("page-in flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2.5 border bg-card px-4 py-3", yours ? "border-2 border-primary" : "border-border", row.status === "available" && !yours && "border-primary/35", inner === "rounded-full" ? "rounded-3xl" : inner)}>
      <p className="flex min-w-0 flex-1 basis-56 flex-wrap items-center gap-x-3 gap-y-1.5">
        <Name domain={row.domain} />
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", p.className)}>{p.text}</span>
        {yours && <YourSearch />}
      </p>
      {row.status === "available" && row.priceBdt !== null && (
        <p className="flex items-baseline gap-2 whitespace-nowrap">
          <span className="font-heading text-lg font-bold text-foreground">{formatBdt(row.priceBdt)}<span className="text-sm font-medium text-muted-foreground">/yr</span></span>
          {row.priceUsd !== null && <span className="text-xs text-muted-foreground">${row.priceUsd.toFixed(2)}</span>}
        </p>
      )}
      {buy && <RegisterButton inner={inner} domain={row.domain} />}
    </li>
  );
}

function Skeleton({ inner, label }: { inner: string; label?: string }) {
  return <li className={cn("shimmer h-16", inner === "rounded-full" ? "rounded-3xl" : inner)}><span className="sr-only">Checking {label ?? "an extension"}</span></li>;
}

function State({ icon: Icon, tone, title, body, inner, children }: { icon: typeof CircleAlert; tone: string; title: string; body: string; inner: string; children: React.ReactNode }) {
  return (
    <div role="status" className={cn("page-in mt-3 flex flex-col items-center gap-3 border border-dashed border-field-border bg-muted/50 px-6 py-10 text-center", inner === "rounded-full" ? "rounded-3xl" : inner)}>
      <span className="flex size-12 items-center justify-center rounded-full bg-background ring-1 ring-border"><Icon aria-hidden className={cn("size-6", tone)} /></span>
      <p className="font-heading text-lg font-semibold text-foreground">{title}</p>
      <p className="max-w-md text-sm text-muted-foreground">{body}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}
