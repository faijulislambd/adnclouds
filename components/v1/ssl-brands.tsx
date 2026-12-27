"use client";

import { useState } from "react";
import Link from "next/link";
import { cta } from "@/components/shared/cta";
import { SlidingTabs } from "@/components/shared/sliding-tabs";
import { SSL_PRICE, sslBrands } from "@/lib/data/ssl";
import { versionHref } from "@/lib/version";

export function SslBrands() {
  const [id, setId] = useState<(typeof sslBrands)[number]["id"]>("sectigo");
  const brand = sslBrands.find((b) => b.id === id)!;
  return (
    <SlidingTabs label="Certificate brand" value={id} onChange={setId} items={sslBrands.map((b) => ({ value: b.id, label: b.name }))}>
      <p className="text-body-lg max-w-prose text-ink-body">{brand.body}</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {brand.types.map((t) => (
          <li key={t.name} className="flex flex-col rounded-3xl border border-border bg-card p-6">
            <h3 className="text-lg font-semibold">{t.name}</h3>
            <p className="mt-2 mb-6 text-ink-body">{t.body}</p>
            <p className="mt-auto font-semibold text-foreground">{SSL_PRICE}</p>
            <Link href={versionHref("v1", "/support")} className={cta("outline", "mt-3 rounded-full")}>Contact Sales<span className="sr-only"> about {brand.name} {t.name}</span></Link>
          </li>
        ))}
      </ul>
    </SlidingTabs>
  );
}
