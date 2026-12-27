"use client";

import { useId, useRef, useState } from "react";
import { ArrowRight, CircleAlert, CircleCheck, CircleX, LoaderCircle, Search } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { links } from "@/lib/data/contact";
import { defaultTlds } from "@/lib/data/features";
import { parseDomain, type DomainCheckResponse } from "@/lib/domain";
import { updatePlans } from "@/lib/plan-store";
import { setTypedName } from "@/lib/typed-name";
import type { Version } from "@/lib/version";
import { cn } from "@/lib/utils";
import { cta } from "./cta";

type State =
  | { kind: "idle" | "loading" }
  | { kind: "valid" | "available" | "unavailable" | "error"; domain: string };

const registerUrl = (domain: string) => `${links.domainRegister}&query=${encodeURIComponent(domain)}`;

const looks: Record<Version, { field: string; select: string; button: string; result: string; dark: boolean }> = {
  v1: { field: "rounded-2xl bg-background", select: "rounded-2xl bg-background", button: "rounded-2xl", result: "rounded-2xl", dark: false },
  v2: { field: "rounded-md bg-background font-mono", select: "rounded-md bg-background font-mono", button: "rounded-md", result: "rounded-md", dark: true },
  v4: { field: "rounded-md bg-background", select: "rounded-md bg-background", button: "rounded-md", result: "rounded-md", dark: false },
  v6: { field: "rounded-xl bg-background", select: "rounded-xl bg-background", button: "rounded-xl", result: "rounded-xl", dark: false },
  v5: { field: "rounded-full bg-background px-6", select: "rounded-full bg-background md:px-5", button: "rounded-full px-6", result: "rounded-3xl", dark: false },
  v3: { field: "rounded-none bg-background", select: "rounded-none bg-background", button: "rounded-none", result: "rounded-none", dark: false },
};

/** Domain search. Availability is shown only when the API returned a real answer. */
export function DomainSearch({ version, className, label = "Domain name", dark = looks[version].dark }: { version: Version; className?: string; label?: string; dark?: boolean }) {
  const s = looks[version];
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const latest = useRef(0);
  const [query, setQuery] = useState("");
  const [tld, setTld] = useState(".com");
  const [error, setError] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const tlds = defaultTlds.includes(tld) ? defaultTlds : [...defaultTlds, tld];

  /** Any edit makes the shown result stale. */
  const invalidate = () => {
    latest.current++;
    setError("");
    setState({ kind: "idle" });
  };

  async function check() {
    const parsed = parseDomain(query, tld);
    if ("error" in parsed) {
      setError(parsed.error);
      setState({ kind: "idle" });
      input.current?.focus();
      return;
    }
    const { sld, tld: ext, domain } = parsed;
    updatePlans({ domain });
    const request = ++latest.current;
    setQuery(sld);
    setTld(ext);
    setError("");
    setState({ kind: "loading" });
    let next: State = { kind: "error", domain };
    try {
      const res = await fetch("/api/domain/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain }) });
      const data = (await res.json()) as DomainCheckResponse;
      if (data.status === "available" || data.status === "unavailable") next = { kind: data.status, domain: data.domain };
      else if (data.status === "unconfigured") next = { kind: "valid", domain: data.domain };
    } catch {
      // Network failure: keep the error state.
    }
    if (request === latest.current) setState(next);
  }

  const reset = () => {
    invalidate();
    setQuery("");
    setTypedName("");
    input.current?.focus();
  };
  const loading = state.kind === "loading";

  return (
    <div className={cn("text-left", className)}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); void check(); }} aria-label="Domain search">
        <label htmlFor={`${id}-q`} className="mb-2 block text-sm font-medium text-foreground">{label}</label>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2.5 md:grid-cols-[minmax(0,1fr)_8.5rem_auto]">
          <input
            ref={input}
            id={`${id}-q`}
            type="text"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            placeholder="yourdomain"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setTypedName(e.target.value); invalidate(); }}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
            className={cn("col-span-2 h-13 w-full min-w-0 border border-field-border px-4 text-base text-foreground placeholder:text-muted-foreground aria-invalid:border-destructive md:col-span-1", s.field)}
          />
          <Select value={tld} onValueChange={(v) => { if (v) { setTld(v); invalidate(); } }}>
            <SelectTrigger aria-label="Domain extension" className={cn("h-13! w-full min-w-0 border-field-border px-3.5 text-base text-foreground", s.select)}><SelectValue /></SelectTrigger>
            <SelectContent className={dark ? "dark scheme-dark" : undefined}>
              {tlds.map((t) => <SelectItem key={t} value={t} className="min-h-11 px-3">{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <button type="submit" disabled={loading} aria-busy={loading} className={cta("solid", cn("h-13 min-w-40 px-4 disabled:opacity-70", s.button))}>
            {loading ? <LoaderCircle aria-hidden className="animate-spin" /> : <Search aria-hidden />}
            {loading ? "Checking…" : "Search Domain"}
          </button>
        </div>
      </form>

      {/* Fixed minimum height so results never push the page around. */}
      <div className="mt-3 min-h-24 sm:min-h-17">
        {error ? (
          <p id={`${id}-error`} role="alert" className="flex items-start gap-2 py-2 text-sm font-medium text-destructive"><CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" /> {error}</p>
        ) : (
          <div role={state.kind === "error" ? "alert" : "status"}>
            {state.kind === "idle" && <p className="py-2 text-sm text-muted-foreground">Type a name, or paste a full address like yourdomain.com.bd.</p>}
            {state.kind === "loading" && <p className="py-2 text-sm text-muted-foreground">Checking the name…</p>}
            {state.kind === "valid" && (
              <Result className={s.result} icon={<CircleCheck aria-hidden className="text-primary" />} text={<><b>{state.domain}</b> is a valid domain name</>}>
                <a href={registerUrl(state.domain)} className={cta("solid", s.button)}>Check Availability <ArrowRight aria-hidden /></a>
              </Result>
            )}
            {state.kind === "available" && (
              <Result className={s.result} icon={<CircleCheck aria-hidden className="text-primary" />} text={<><b>{state.domain}</b> · Available</>}>
                <a href={registerUrl(state.domain)} className={cta("solid", s.button)}>Register Now <ArrowRight aria-hidden /></a>
              </Result>
            )}
            {state.kind === "unavailable" && (
              <Result className={s.result} icon={<CircleX aria-hidden className="text-destructive" />} text={<><b>{state.domain}</b> · Already registered</>}>
                <button type="button" onClick={reset} className={cta("outline", s.button)}>Try Another Domain</button>
              </Result>
            )}
            {state.kind === "error" && (
              <Result className={s.result} icon={<CircleAlert aria-hidden className="text-destructive" />} text={<>We couldn&apos;t check <b>{state.domain}</b> right now.</>}>
                <button type="button" onClick={() => void check()} className={cta("outline", s.button)}>Try Again</button>
                <a href={registerUrl(state.domain)} className={cta("text")}>Search on the portal</a>
              </Result>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Result({ icon, text, children, className }: { icon: React.ReactNode; text: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("page-in flex flex-col gap-3 bg-success-tint px-4 py-3 text-foreground sm:flex-row sm:items-center sm:justify-between", className)}>
      <p className="flex min-w-0 items-start gap-2.5 text-base [&_svg]:mt-1 [&_svg]:size-5 [&_svg]:shrink-0"><span className="contents">{icon}</span><span className="min-w-0 break-words">{text}</span></p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">{children}</div>
    </div>
  );
}
