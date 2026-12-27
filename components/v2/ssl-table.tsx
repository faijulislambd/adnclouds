"use client";

import { useState } from "react";
import Link from "next/link";
import { cta } from "@/components/shared/cta";
import { SlidingTabs } from "@/components/shared/sliding-tabs";
import { SSL_PRICE, sslBrands } from "@/lib/data/ssl";
import { Console } from "./kit";
import { versionHref } from "@/lib/version";

export function SslTable() {
  const [id, setId] = useState<(typeof sslBrands)[number]["id"]>("sectigo");
  const brand = sslBrands.find((b) => b.id === id)!;
  return (
    <SlidingTabs look="segment" label="Certificate brand" value={id} onChange={setId} items={sslBrands.map((b) => ({ value: b.id, label: b.name }))}>
      <Console title={`${brand.name} certificates`}>
        <p className="border-b border-border p-5 text-muted-foreground sm:px-6">{brand.body}</p>
        <ul>
          {brand.types.map((t) => (
            <li key={t.name} className="grid gap-x-6 gap-y-2 border-b border-border p-5 last:border-b-0 sm:px-6 md:grid-cols-[1.2fr_1.6fr_auto_auto] md:items-center">
              <h3 className="font-semibold">{t.name}</h3>
              <p className="text-muted-foreground">{t.body}</p>
              <p className="font-mono text-sm text-foreground">{SSL_PRICE}</p>
              <Link href={versionHref("v2", "/support")} className={cta("outline", "rounded-md")}>Contact Sales<span className="sr-only"> about {brand.name} {t.name}</span></Link>
            </li>
          ))}
        </ul>
      </Console>
    </SlidingTabs>
  );
}
