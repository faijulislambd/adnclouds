"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowRight, CircleAlert, CircleCheck, CircleHelp, CircleX, History, LoaderCircle, Search, X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { links } from "@/lib/data/contact";
import { heroTlds, parseDomain, type DomainBatchResponse, type DomainResult, type TldPricing } from "@/lib/domain";
import { updatePlans } from "@/lib/plan-store";
import { setDomainQuery, useDomainQuery } from "@/lib/typed-name";
import type { Version } from "@/lib/version";
import { cn } from "@/lib/utils";
import { cta } from "./cta";

const registerUrl = (domain: string) => `${links.domainRegister}&query=${encodeURIComponent(domain)}`;
const EXAMPLES = ["yourbrand.com", "yourshop.com.bd", "yourstartup.net"];

/** Per-version shape. Colours come from the theme, so light and dark both work. */
const looks: Record<Version, { radius: string; inner: string; font?: string }> = {
  v1: { radius: "rounded-2xl", inner: "rounded-xl" },
  v2: { radius: "rounded-lg", inner: "rounded-md", font: "font-mono" },
  v3: { radius: "rounded-none", inner: "rounded-none" },
  v4: { radius: "rounded-lg", inner: "rounded-md" },
  v5: { radius: "rounded-full", inner: "rounded-full" },
  v6: { radius: "rounded-2xl", inner: "rounded-xl" },
};

/* ── Prices: only from WHMCS, fetched once per page ── */
let pricing: Promise<TldPricing> | null = null;
const getPricing = () => (pricing ??= fetch("/api/domain/pricing").then((r) => r.json() as Promise<TldPricing>).catch(() => ({ status: "error", prices: {} }) as TldPricing));
function usePrices() {
  const [prices, setPrices] = useState<Record<string, string>>({});
  useEffect(() => {
    let live = true;
    void getPricing().then((p) => live && setPrices(p.prices));
    return () => {
      live = false;
    };
  }, []);
  return prices;
}

/* ── The last three searches, kept on this device ── */
const RECENT = "adn-recent-domains";
const recentListeners = new Set<() => void>();
let recent: string[] | null = null;
const readRecent = () => {
  if (!recent) {
    try {
      const saved = JSON.parse(localStorage.getItem(RECENT) ?? "[]") as unknown;
      recent = Array.isArray(saved) ? saved.filter((d): d is string => typeof d === "string" && !("error" in parseDomain(d, ".com"))).slice(0, 3) : [];
    } catch {
      recent = [];
    }
  }
  return recent;
};
const writeRecent = (list: string[]) => {
  recent = list.slice(0, 3);
  try {
    localStorage.setItem(RECENT, JSON.stringify(recent));
  } catch {}
  recentListeners.forEach((l) => l());
};
const none: string[] = [];
const useRecent = () => useSyncExternalStore((l) => (recentListeners.add(l), () => recentListeners.delete(l)), readRecent, () => none);

/** The placeholder types out example names, until the field is focused. None with reduced motion. */
function useTypingPlaceholder(paused: boolean) {
  const reduce = useReducedMotion();
  const [text, setText] = useState(EXAMPLES[0]);
  useEffect(() => {
    if (reduce || paused) return;
    let word = 0, chars = 0, hold = 0;
    const id = setInterval(() => {
      const target = EXAMPLES[word];
      if (chars < target.length) setText(target.slice(0, ++chars));
      else if (++hold > 22) {
        word = (word + 1) % EXAMPLES.length;
        chars = 0;
        hold = 0;
        setText("");
      }
    }, 85);
    return () => clearInterval(id);
  }, [reduce, paused]);
  return reduce || paused ? EXAMPLES[0] : text;
}

type State =
  | { kind: "idle" }
  | { kind: "loading"; names: string[] }
  | { kind: "done"; results: DomainResult[] }
  | { kind: "error"; names: string[] };

/**
 * The hero domain search: one bar with the extension built in, quick extension chips, a results list for
 * .com, .net, .org and .com.bd at once, and the last three searches. Availability is shown only when there is
 * a real answer; prices only when WHMCS gives them.
 */
export function DomainSearch({ version, className, label = "Search for your domain", shortcut = false, compact = false, dark = false, center = false }: {
  version: Version;
  className?: string;
  label?: string;
  /** "/" anywhere on the page focuses the search. Only for the one hero search on a homepage. */
  shortcut?: boolean;
  /** Smaller bar without the chips and trust line, for tight spots. */
  compact?: boolean;
  /** The list of extensions opens outside the page's dark section, so it needs telling. */
  dark?: boolean;
  /** Centres the chips, trust line and recent searches under the bar. */
  center?: boolean;
}) {
  const s = looks[version];
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const latest = useRef(0);
  const query = useDomainQuery();
  const [tld, setTld] = useState(".com");
  const [error, setError] = useState("");
  const [focused, setFocused] = useState(false);
  const [state, setState] = useState<State>({ kind: "idle" });
  const prices = usePrices();
  const history = useRecent();
  const placeholder = useTypingPlaceholder(focused || !!query);
  const tlds = heroTlds.includes(tld) ? heroTlds : [...heroTlds, tld];

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName) || t.closest("[role=dialog],[role=listbox]")) return;
      e.preventDefault();
      input.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut]);

  const validate = (value: string) => {
    const parsed = parseDomain(value, tld);
    if ("error" in parsed) {
      setError(parsed.error);
      return null;
    }
    setError("");
    return parsed;
  };

  async function search(value = query, ext = tld) {
    const parsed = parseDomain(value, ext);
    if ("error" in parsed) {
      setError(parsed.error);
      setState({ kind: "idle" });
      input.current?.focus();
      return;
    }
    const { sld, tld: typedTld, domain } = parsed;
    setDomainQuery(sld);
    setTld(typedTld);
    setError("");
    updatePlans({ domain });
    writeRecent([domain, ...readRecent().filter((d) => d !== domain)]);
    const names = [...new Set([typedTld, ...heroTlds])].slice(0, 5).map((t) => sld + t);
    const request = ++latest.current;
    setState({ kind: "loading", names });
    let next: State = { kind: "error", names };
    try {
      const res = await fetch("/api/domain/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domains: names }) });
      const data = (await res.json()) as DomainBatchResponse;
      if ("results" in data) next = { kind: "done", results: data.results };
      else if (data.status === "invalid") {
        setError(data.message);
        next = { kind: "idle" };
      }
    } catch {
      // Network failure: keep the error state.
    }
    if (request === latest.current) setState(next);
  }

  const tryAnother = () => {
    latest.current++;
    setDomainQuery("");
    setState({ kind: "idle" });
    input.current?.focus();
  };
  const loading = state.kind === "loading";
  const hint = !compact && shortcut && !focused && !query;

  return (
    <div className={cn("@container text-left", s.font, className)}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); void search(); }} role="search" aria-label="Domain search">
        <label htmlFor={`${id}-q`} className={cn("mb-2 block text-sm font-medium text-foreground", s.font ? "" : "font-heading")}>{label}</label>
        <div className="flex flex-col gap-2.5 @lg:flex-row @lg:items-stretch">
          <div
            className={cn(
              "relative flex min-w-0 flex-1 items-center border bg-background text-foreground transition-[box-shadow,border-color] duration-200 has-[input:focus-visible]:border-primary has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
              compact ? "h-13" : "h-14 search-glow md:h-16",
              error ? "border-destructive" : "border-field-border",
              s.radius,
            )}
          >
            <Search aria-hidden className={cn("ml-4 shrink-0 text-muted-foreground", compact ? "size-5" : "size-5 md:size-6")} />
            <input
              ref={input}
              id={`${id}-q`}
              type="text"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              placeholder={placeholder}
              value={query}
              onFocus={() => setFocused(true)}
              onBlur={() => {
                setFocused(false);
                if (query.trim()) validate(query);
              }}
              onChange={(e) => {
                latest.current++;
                setDomainQuery(e.target.value);
                setError("");
                if (state.kind !== "idle") setState({ kind: "idle" });
              }}
              aria-invalid={!!error}
              aria-describedby={cn(error && `${id}-error`, hint && `${id}-hint`) || undefined}
              className={cn("h-full w-full min-w-0 bg-transparent px-3 text-foreground placeholder:text-muted-foreground focus-visible:outline-none", compact ? "text-base" : "text-base md:text-lg")}
            />
            {hint && <kbd id={`${id}-hint`} aria-label="Press slash to search" className="mr-2 hidden h-7 min-w-7 items-center justify-center rounded-md border border-field-border px-1.5 font-mono text-sm text-muted-foreground lg:flex">/</kbd>}
            <span aria-hidden className="h-7 w-px shrink-0 bg-border" />
            <Select value={tld} onValueChange={(v) => { if (v) { setTld(v); setState({ kind: "idle" }); } }}>
              <SelectTrigger aria-label="Domain extension" className={cn("h-full! w-[7.5rem] shrink-0 border-0 bg-transparent px-3 text-base text-foreground shadow-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-transparent", s.radius)}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={dark ? "dark scheme-dark" : undefined}>
                {tlds.map((t) => <SelectItem key={t} value={t} className="min-h-11 px-3">{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <button type="submit" disabled={loading} aria-busy={loading} className={cta("solid", cn("shrink-0 px-6 text-base disabled:opacity-70", compact ? "h-13" : "h-14 md:h-16 md:px-8", s.radius))}>
            {loading ? <LoaderCircle aria-hidden className="animate-spin" /> : <Search aria-hidden />}
            {loading ? "Checking…" : "Search Domain"}
          </button>
        </div>
      </form>

      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 flex items-start gap-2 text-sm font-medium text-destructive">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" /> {error}
        </p>
      )}

      {!compact && (
        <div className={cn("mt-3 flex flex-wrap items-center gap-x-4 gap-y-2", center && "justify-center")}>
          <ul aria-label="Popular extensions" className={cn("flex flex-wrap gap-2", center && "justify-center")}>
            {heroTlds.map((t) => (
              <li key={t}>
                <button
                  type="button"
                  aria-pressed={t === tld}
                  onClick={() => {
                    setTld(t);
                    if (query.trim()) void search(query.split(".")[0], t);
                    else input.current?.focus();
                  }}
                  className={cn("inline-flex min-h-11 items-center gap-1.5 border border-border bg-background/80 px-3.5 text-sm font-semibold text-foreground transition-colors hover:border-primary aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:text-accent-foreground sm:min-h-9", s.inner)}
                >
                  {t}
                  {prices[t] && <span className="font-normal text-muted-foreground">{prices[t]}</span>}
                </button>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">Live availability check · Local support for .bd domains</p>
        </div>
      )}

      {history.length > 0 && state.kind === "idle" && !compact && (
        <div className={cn("mt-3 flex flex-wrap items-center gap-2 text-sm", center && "justify-center")}>
          <span className="inline-flex items-center gap-1.5 text-muted-foreground"><History aria-hidden className="size-4" /> Recent</span>
          {history.map((d) => (
            <button key={d} type="button" onClick={() => { const p = parseDomain(d, ".com"); if (!("error" in p)) void search(p.sld, p.tld); }} className={cn("min-h-11 border border-border px-3 font-mono text-foreground transition-colors hover:border-primary sm:min-h-8", s.inner)}>
              {d}
            </button>
          ))}
          <button type="button" onClick={() => writeRecent([])} className="inline-flex min-h-11 items-center gap-1 px-2 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline sm:min-h-8">
            <X aria-hidden className="size-3.5" /> Clear<span className="sr-only"> recent searches</span>
          </button>
        </div>
      )}

      <div aria-live="polite" className="mt-3">
        {state.kind === "loading" && (
          <ul aria-label="Checking" className="grid gap-2">
            {state.names.map((n) => <li key={n} className={cn("shimmer h-[60px]", s.inner)}><span className="sr-only">Checking {n}</span></li>)}
          </ul>
        )}
        {state.kind === "done" && (
          <ul aria-label="Results" className="grid gap-2">
            {state.results.map((r) => <ResultRow key={r.domain} result={r} price={prices[r.domain.slice(r.domain.indexOf("."))]} radius={s.inner} onTryAnother={tryAnother} />)}
          </ul>
        )}
        {state.kind === "error" && (
          <div role="alert" className={cn("page-in flex flex-col gap-3 border border-destructive/40 bg-danger-tint px-4 py-3 text-foreground sm:flex-row sm:items-center sm:justify-between", s.inner)}>
            <p className="flex items-start gap-2.5"><CircleAlert aria-hidden className="mt-1 size-5 shrink-0 text-destructive" /> We couldn&apos;t check <b className="break-all">{state.names[0]}</b> right now.</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <button type="button" onClick={() => void search()} className={cta("outline", s.inner)}>Try Again</button>
              <a href={registerUrl(state.names[0])} className={cta("text")}>Search on the portal</a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const statusLook = {
  available: { icon: CircleCheck, text: "Available", tone: "text-primary", row: "border-primary/40 bg-success-tint" },
  likely: { icon: CircleCheck, text: "Looks available", tone: "text-primary", row: "border-border bg-card" },
  unavailable: { icon: CircleX, text: "Taken", tone: "text-muted-foreground", row: "border-border bg-muted" },
  unknown: { icon: CircleHelp, text: "Check in portal", tone: "text-muted-foreground", row: "border-border bg-card" },
} as const;

function ResultRow({ result, price, radius, onTryAnother }: { result: DomainResult; price?: string; radius: string; onTryAnother: () => void }) {
  const look = statusLook[result.status];
  const dot = result.domain.indexOf(".");
  const Icon = look.icon;
  return (
    <li className={cn("page-in flex min-h-[60px] flex-wrap items-center gap-x-4 gap-y-2 border px-4 py-2.5 text-foreground", look.row, radius)}>
      <p className="flex min-w-0 flex-1 basis-56 flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-mono text-base font-bold break-all sm:text-lg">{result.domain.slice(0, dot)}<span className="text-primary">{result.domain.slice(dot)}</span></span>
        <span className={cn("inline-flex items-center gap-1.5 text-sm font-semibold", look.tone)}><Icon aria-hidden className="size-4" />{look.text}</span>
        {price && result.status !== "unavailable" && <span className="text-sm text-muted-foreground">{price} first year</span>}
      </p>
      {result.status === "available" && <a href={registerUrl(result.domain)} className={cta("solid", radius)}>Register <ArrowRight aria-hidden /><span className="sr-only"> {result.domain}</span></a>}
      {result.status === "likely" && <a href={registerUrl(result.domain)} className={cta("outline", radius)}>Confirm in cart <ArrowRight aria-hidden /><span className="sr-only"> for {result.domain}</span></a>}
      {result.status === "unknown" && <a href={registerUrl(result.domain)} className={cta("outline", radius)}>Check in portal<span className="sr-only">: {result.domain}</span></a>}
      {result.status === "unavailable" && <button type="button" onClick={onTryAnother} className={cta("text")}>Try another</button>}
    </li>
  );
}
