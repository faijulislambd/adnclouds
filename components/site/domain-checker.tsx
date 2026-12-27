"use client";

import { useId, useRef, useState } from "react";
import { motion, useReducedMotion, AnimatePresence } from "motion/react";
import { ArrowRight, CircleAlert, CircleCheck, CircleX, Loader2, RotateCcw, Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { links, popularTlds } from "@/lib/content/site";
import type { DomainCheckResponse } from "@/lib/domain";
import { cn } from "@/lib/utils";

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "available"; domain: string }
  | { kind: "unavailable"; domain: string }
  | { kind: "service-error" };

const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

function validate(raw: string): { sld: string; tld: string | null } | { error: string } {
  const value = raw.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  if (!value) return { error: "Enter a domain name to search." };
  if (/\s/.test(value)) return { error: "Domain names can't contain spaces." };
  const dot = value.indexOf(".");
  const sld = dot === -1 ? value : value.slice(0, dot);
  const tld = dot === -1 ? null : value.slice(dot);
  if (sld.length > 63) return { error: "Domain names must be 63 characters or fewer." };
  if (!LABEL.test(sld))
    return { error: "Use letters, numbers and hyphens only. Names can't start or end with a hyphen." };
  if (tld && !/^(?:\.[a-z]{2,63}){1,2}$/.test(tld)) return { error: "That extension doesn't look right. Try .com or .com.bd." };
  return { sld, tld };
}

export function DomainChecker({ compact = false, id }: { compact?: boolean; id?: string }) {
  const uid = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();
  const [query, setQuery] = useState("");
  const [tld, setTld] = useState(".com");
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<State>({ kind: "idle" });

  const tlds = popularTlds.includes(tld) ? popularTlds : [...popularTlds, tld];

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = validate(query);
    if ("error" in v) {
      setError(v.error);
      setState({ kind: "idle" });
      inputRef.current?.focus();
      return;
    }
    setError(null);
    const ext = v.tld ?? tld;
    if (v.tld) {
      setTld(v.tld);
      setQuery(v.sld);
    }
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/domain/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: v.sld + ext }),
      });
      const data = (await res.json()) as DomainCheckResponse;
      if (data.status === "available" || data.status === "unavailable") setState({ kind: data.status, domain: data.domain });
      else if (data.status === "invalid") {
        setError(data.message);
        setState({ kind: "idle" });
      } else setState({ kind: "service-error" });
    } catch {
      setState({ kind: "service-error" });
    }
  }

  function reset() {
    setQuery("");
    setState({ kind: "idle" });
    inputRef.current?.focus();
  }

  const loading = state.kind === "loading";
  const errorId = `${uid}-error`;
  const helpId = `${uid}-help`;

  return (
    <div id={id} className="scroll-mt-28">
      <form onSubmit={onSubmit} noValidate aria-label="Domain search">
        <label htmlFor={`${uid}-q`} className={cn("text-h3 block text-ink", compact && "sr-only")}>
          Find Your Perfect Domain
        </label>
        <div className={cn("grid grid-cols-[1fr_auto] gap-3 md:grid-cols-[1fr_auto_auto]", !compact && "mt-4")}>
          <div className="relative col-span-2 md:col-span-1">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={inputRef}
              id={`${uid}-q`}
              name="domain"
              type="text"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              autoComplete="off"
              placeholder="yourdomain"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (error) setError(null);
              }}
              aria-invalid={!!error}
              aria-describedby={error ? errorId : helpId}
              className={cn(
                "h-14 w-full rounded-xl border bg-white pr-4 pl-12 text-base text-ink transition-colors outline-none placeholder:text-muted-foreground/80",
                "hover:border-border-strong focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30",
                error ? "border-danger" : "border-border",
              )}
            />
          </div>
          <Select value={tld} onValueChange={(v) => v && setTld(v)}>
            <SelectTrigger
              aria-label="Domain extension"
              className="h-14! w-full min-w-28 rounded-xl border-border bg-white px-4 font-heading text-base font-semibold text-teal-900 md:w-32"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {tlds.map((t) => (
                <SelectItem key={t} value={t} className="font-heading font-medium">
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type="submit" size="lg" disabled={loading} aria-busy={loading} className="h-14 min-w-44">
            {loading ? (
              <>
                <Loader2 aria-hidden className="animate-spin" data-icon="inline-start" /> Checking…
              </>
            ) : (
              <>
                <Search aria-hidden data-icon="inline-start" /> Search Domain
              </>
            )}
          </Button>
        </div>

        {error && (
          <p id={errorId} role="alert" className="mt-2 flex items-center gap-1.5 text-sm font-medium text-danger">
            <CircleAlert aria-hidden className="size-4 shrink-0" /> {error}
          </p>
        )}
      </form>

      <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        <span className="shrink-0 text-sm text-muted-foreground">Popular:</span>
        {popularTlds.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTld(t)}
            aria-pressed={tld === t}
            className={cn(
              "h-9 shrink-0 rounded-full border px-3.5 font-heading text-sm font-medium transition-colors",
              tld === t
                ? "border-primary bg-success-tint text-brand-green-strong"
                : "border-border bg-white text-teal-900 hover:border-border-strong",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mt-4 min-h-16">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={state.kind}
            initial={{ opacity: 0, y: reduce ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            {state.kind === "idle" && !error && (
              <p id={helpId} className="text-sm text-muted-foreground">
                Search for a name to check availability. Registration, transfer and renewal are handled on the ADN portal.
              </p>
            )}
            {state.kind === "loading" && (
              <div className="flex h-16 items-center gap-3 rounded-xl bg-surface-mint px-4" aria-label="Checking availability">
                <span className="h-3 w-48 animate-pulse rounded-full bg-mint-tint" />
                <span className="h-3 w-24 animate-pulse rounded-full bg-mint-tint" />
              </div>
            )}
            {state.kind === "available" && (
              <ResultRow tone="success" icon={CircleCheck}>
                <span>
                  <strong className="font-semibold">{state.domain}</strong> is available
                </span>
                <a
                  href={`${links.domainRegister}&query=${encodeURIComponent(state.domain)}`}
                  className={buttonVariants({ size: "default" })}
                >
                  Register Now <ArrowRight aria-hidden data-icon="inline-end" />
                </a>
              </ResultRow>
            )}
            {state.kind === "unavailable" && (
              <ResultRow tone="danger" icon={CircleX}>
                <span>
                  <strong className="font-semibold">{state.domain}</strong> is already registered
                </span>
                <span className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={reset}>
                    Try Another Domain
                  </Button>
                  <a
                    href={`${links.domainTransfer}&query=${encodeURIComponent(state.domain)}`}
                    className={buttonVariants({ variant: "link" })}
                  >
                    Own it? Transfer
                  </a>
                </span>
              </ResultRow>
            )}
            {state.kind === "service-error" && (
              <ResultRow tone="neutral" icon={CircleAlert}>
                <span>We couldn&apos;t check availability right now. Please try again, or search on our portal.</span>
                <span className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={(e) => onSubmit(e as unknown as React.FormEvent)}>
                    <RotateCcw aria-hidden data-icon="inline-start" /> Retry
                  </Button>
                  <a href={links.domainRegister} className={buttonVariants({ variant: "link" })}>
                    Open portal
                  </a>
                </span>
              </ResultRow>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function ResultRow({
  tone,
  icon: Icon,
  children,
}: {
  tone: "success" | "danger" | "neutral";
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  children: [React.ReactNode, React.ReactNode];
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
        tone === "success" && "bg-success-tint text-teal-900",
        tone === "danger" && "bg-danger-tint text-ink",
        tone === "neutral" && "bg-surface-mint text-ink-body",
      )}
    >
      <p className="flex items-start gap-2.5 text-base">
        <Icon
          aria-hidden
          className={cn(
            "mt-0.5 size-5 shrink-0",
            tone === "success" && "text-brand-green-strong",
            tone === "danger" && "text-danger",
            tone === "neutral" && "text-muted-foreground",
          )}
        />
        {children[0]}
      </p>
      {children[1]}
    </div>
  );
}
