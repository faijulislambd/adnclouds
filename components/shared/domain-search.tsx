"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CircleAlert, LoaderCircle, Search } from "lucide-react";
import { normalise } from "@/lib/domain";
import { updatePlans } from "@/lib/plan-store";
import { setDomainQuery, useDomainQuery } from "@/lib/typed-name";
import type { Version } from "@/lib/version";
import { cn } from "@/lib/utils";
import { cta } from "./cta";
import { checkSearch, DomainResults, loadTlds } from "./domain-results";

const PLACEHOLDER = "Find your domain, e.g. mybrand or mybrand.com";

/** Per-version shape. Colours come from the theme, so light and dark both work. */
const looks: Record<Version, { radius: string; font?: string }> = {
  v1: { radius: "rounded-2xl" },
  v2: { radius: "rounded-lg", font: "font-mono" },
  v3: { radius: "rounded-none" },
  v4: { radius: "rounded-lg" },
  v5: { radius: "rounded-full" },
  v6: { radius: "rounded-2xl" },
};

/**
 * The domain search: one field and a Search button. Type a name ("mybrand") or a full domain ("mybrand.com.bd");
 * the results open in a modal. Availability and prices come only from our Reseller API.
 */
export function DomainSearch({ version, className, label = "Search for your domain", shortcut = false, compact = false, center = false }: {
  version: Version;
  className?: string;
  label?: string;
  /** "/" anywhere on the page focuses the search. Only for the one hero search on a homepage. */
  shortcut?: boolean;
  /** A smaller bar without the line under it, for tight spots. */
  compact?: boolean;
  /** Centres the line under the bar. */
  center?: boolean;
}) {
  const s = looks[version];
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const query = useDomainQuery();
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState(false);
  const [searched, setSearched] = useState("");
  /** A new number for every search, so the results modal starts fresh each time. */
  const [searchId, setSearchId] = useState(0);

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

  async function search(value: string) {
    setChecking(true);
    const check = await checkSearch(value);
    setChecking(false);
    if ("error" in check) {
      setError(check.error);
      input.current?.focus();
      return;
    }
    setError("");
    const host = normalise(value);
    // Version 5's build remembers the name; a bare name stands in as .com until one is chosen.
    updatePlans({ domain: host.includes(".") ? host : `${host}.com` });
    setSearched(value.trim());
    setSearchId((n) => n + 1);
    setOpen(true);
  }

  const hint = !compact && shortcut && !focused && !query;

  return (
    <div className={cn("@container text-left", s.font, className)}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); void search(query); }} role="search" aria-label="Domain search">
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
              placeholder={PLACEHOLDER}
              value={query}
              onFocus={() => {
                setFocused(true);
                // Fetch the list of extensions early, so the search can split "shop.com.bd" at once.
                void loadTlds().catch(() => {});
              }}
              onBlur={() => setFocused(false)}
              onChange={(e) => {
                setDomainQuery(e.target.value);
                setError("");
              }}
              aria-invalid={!!error}
              aria-describedby={cn(error && `${id}-error`, hint && `${id}-hint`) || undefined}
              className={cn("h-full w-full min-w-0 bg-transparent px-3 text-foreground placeholder:text-muted-foreground focus-visible:outline-none", compact ? "text-base" : "text-base md:text-lg")}
            />
            {hint && <kbd id={`${id}-hint`} aria-label="Press slash to search" className="mr-3 hidden h-7 min-w-7 items-center justify-center rounded-md border border-field-border px-1.5 font-mono text-sm text-muted-foreground lg:flex">/</kbd>}
          </div>
          <button type="submit" disabled={checking} aria-busy={checking} className={cta("solid", cn("shrink-0 px-6 text-base disabled:opacity-70", compact ? "h-13" : "h-14 md:h-16 md:px-8", s.radius))}>
            {checking ? <LoaderCircle aria-hidden className="animate-spin" /> : <Search aria-hidden />}
            Search
          </button>
        </div>
      </form>

      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 flex items-start gap-2 text-sm font-medium text-destructive">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" /> {error}
        </p>
      )}

      {!compact && <p className={cn("mt-3 text-sm text-muted-foreground", center && "text-center")}>Live availability check · Local support for .bd domains</p>}

      <DomainResults
        key={searchId}
        version={version}
        query={searched}
        open={open}
        onOpenChange={setOpen}
        onSearch={(q) => {
          setDomainQuery(q);
          setSearched(q.trim());
          setSearchId((n) => n + 1);
        }}
      />
    </div>
  );
}
