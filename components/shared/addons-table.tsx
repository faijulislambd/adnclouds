"use client";

import { useState } from "react";
import { addOns, addOnsNote, CALL_FOR_PRICE } from "@/lib/data/addons";
import { contact } from "@/lib/data/contact";
import { Price } from "./price";
import { SlidingTabs } from "./sliding-tabs";

/** Opens on Dedicated because that is the tab with published prices. */
export function AddOnsTable({ look }: { look: "pill" | "segment" | "line" }) {
  const [tab, setTab] = useState<"shared" | "dedicated">("dedicated");
  return (
    <SlidingTabs look={look} label="Add-on type" value={tab} onChange={setTab} items={[{ value: "shared", label: "Shared add-ons" }, { value: "dedicated", label: "Dedicated add-ons" }]}>
      <ul className="border-t border-border">
        {addOns.map((a) => (
          <li key={a.item} className="flex min-h-14 flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-border py-3">
            <span className="text-foreground">{a.item}</span>
            {a[tab] === CALL_FOR_PRICE ? (
              <a href={contact.hotline.href} className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">{CALL_FOR_PRICE}</a>
            ) : (
              <Price value={a[tab]} className="text-lg text-foreground" />
            )}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted-foreground">{addOnsNote}</p>
    </SlidingTabs>
  );
}
