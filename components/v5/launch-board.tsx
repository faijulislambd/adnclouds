"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { Price } from "@/components/shared/price";
import { links } from "@/lib/data/contact";
import { products, type Plan } from "@/lib/data/plans";
import { SSL_PRICE } from "@/lib/data/ssl";
import { resetBuild } from "@/lib/plan-store";
import { versionHref } from "@/lib/version";
import { goToChapter } from "./scroll";
import { useBuild } from "./use-build";

const button = "w-full rounded-full lg:w-auto";
const amount = (plan: Plan) => <><Price value={plan.price} className="text-2xl text-foreground" /> /{plan.period}</>;

/** Departures-style summary. Prices are listed one by one and never added up, since they bill on different cycles. */
export function LaunchBoard() {
  const b = useBuild();
  const rows = [
    {
      name: "Domain",
      value: b.domain,
      note: b.hasDomain ? "Your name" : "Example name",
      price: "Price on the portal",
      action: b.hasDomain
        ? <a href={`${links.domainRegister}&query=${encodeURIComponent(b.domain)}`} className={cta("solid", button)}>Check and register</a>
        : <a href="#name" onClick={(e) => { e.preventDefault(); goToChapter("name"); }} className={cta("outline", button)}>Choose a name</a>,
    },
    { name: products.hosting.short, value: b.hosting.label, note: b.hasHosting ? "Your choice" : b.hosting.popular ? "Popular plan" : "", price: amount(b.hosting), action: <a href={b.hosting.href} className={cta("solid", button)}>Order hosting</a> },
    { name: products[b.vpsKind].short, value: `${b.vps.label}, ${b.vps.tier}`, note: b.hasVps ? "Your choice" : b.vps.popular ? "Popular plan" : "", price: amount(b.vps), action: <a href={b.vps.href} className={cta("solid", button)}>Order server</a> },
    b.ssl
      ? { name: "SSL", value: b.ssl, note: "Your choice", price: SSL_PRICE, action: <Link href={versionHref("v5", "/support")} className={cta("solid", button)}>Ask for a price</Link> }
      : { name: "SSL", value: "Free Basic SSL", note: "Included", price: "Comes with your hosting plan", action: <Link href={versionHref("v5", "/ssl")} className={cta("outline", button)}>Compare certificates</Link> },
  ];
  return (
    <div className="dark mt-10 overflow-hidden rounded-3xl bg-background text-foreground scheme-dark">
      <ul>
        {rows.map((r) => (
          <li key={r.name} className="grid items-center gap-x-8 gap-y-3 border-b border-border p-6 lg:min-h-28 lg:grid-cols-[9rem_1fr_15rem_13rem] lg:px-10 lg:py-5">
            <h3 className="font-heading font-semibold text-foreground/80">{r.name}</h3>
            <div className="min-w-0">
              <p className="font-mono text-2xl leading-8 font-bold break-words lg:text-[28px] lg:leading-9">{r.value}</p>
              {r.note && <p className="mt-0.5 text-sm font-medium text-primary">{r.note}</p>}
            </div>
            <p className="text-foreground/80">{r.price}</p>
            <div className="lg:text-right">{r.action}</div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 px-6 py-4 lg:px-10">
        <p className="text-sm text-foreground/80">Items you skipped show a popular plan. Hosting is billed yearly and servers monthly.</p>
        <button type="button" onClick={() => { resetBuild(); goToChapter("name"); }} className={cta("text")}><RotateCcw aria-hidden /> Start over</button>
      </div>
    </div>
  );
}
