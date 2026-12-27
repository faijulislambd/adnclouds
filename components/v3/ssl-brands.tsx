"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SlidingTabs } from "@/components/shared/sliding-tabs";
import { SSL_PRICE, sslBrands } from "@/lib/data/ssl";
import { versionHref } from "@/lib/version";

export function SslBrands() {
  const [id, setId] = useState<(typeof sslBrands)[number]["id"]>("sectigo");
  const brand = sslBrands.find((b) => b.id === id)!;
  return (
    <SlidingTabs look="line" label="Certificate brand" value={id} onChange={setId} items={sslBrands.map((b) => ({ value: b.id, label: b.name }))}>
      <p className="text-body-lg max-w-2xl text-ink-body">{brand.body}</p>
      <ul className="mt-6 border-t-2 border-foreground">
        {brand.types.map((t) => (
          <li key={t.name} className="border-b border-border">
            <Link href={versionHref("v3", "/support")} className="group grid gap-x-8 gap-y-1 py-6 hover:text-primary md:grid-cols-[1.2fr_1fr_auto] md:items-center">
              <h3 className="font-heading text-2xl font-semibold transition-colors group-hover:text-primary lg:text-3xl">{t.name}</h3>
              <span className="text-ink-body">{t.body}</span>
              <span className="mt-2 flex items-center gap-2 font-semibold text-primary md:mt-0">{SSL_PRICE} <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover:translate-x-1" /></span>
            </Link>
          </li>
        ))}
      </ul>
    </SlidingTabs>
  );
}
