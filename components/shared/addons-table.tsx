"use client";

import { useState } from "react";
import { addOns, addOnsNote, addOnTabs, CALL_FOR_PRICE } from "@/lib/data/addons";
import { contact } from "@/lib/data/contact";
import { PlanTabs } from "./plan-tabs";
import { Price } from "./price";

/** ADN's add-ons table, measured from the live site. Identical in every version. */
export function AddonsTable({ initial = "shared" }: { initial?: "shared" | "dedicated" }) {
  const [tab, setTab] = useState<"shared" | "dedicated">(initial);
  return (
    <PlanTabs label="Add-on type" value={tab} onChange={setTab} items={addOnTabs}>
      <p className="mx-auto max-w-3xl text-center font-heading text-base text-muted-foreground lg:text-xl">{addOnsNote}</p>
      <table className="mt-10 w-full border-collapse border border-adn-line text-left font-heading">
        <caption className="sr-only">{addOnTabs.find((t) => t.value === tab)!.label}</caption>
        <thead className="bg-adn-teal text-sm text-on-dark">
          <tr><th scope="col" className="w-1/2 px-3 py-4 font-bold sm:px-6 lg:w-[38%]">Item</th><th scope="col" className="px-3 py-4 font-bold sm:px-6">Price per Month (Items can be added from the cart)</th></tr>
        </thead>
        <tbody>
          {addOns.map((a) => (
            <tr key={a.item} className="border-t border-adn-line odd:bg-row-a even:bg-row-b">
              <th scope="row" className="px-3 py-2.5 text-sm font-normal text-foreground/85 sm:px-6">{a.item}</th>
              <td className="px-3 py-2.5 font-semibold text-foreground sm:px-6">
                {a[tab] === CALL_FOR_PRICE ? <a href={contact.hotline.href} className="underline-offset-4 hover:underline">{CALL_FOR_PRICE}</a> : <Price value={a[tab]} brand />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </PlanTabs>
  );
}
