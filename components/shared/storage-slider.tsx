"use client";

import { useState } from "react";
import { CALL_FOR_PRICE, storageSteps } from "@/lib/data/addons";
import { contact } from "@/lib/data/contact";
import { cta } from "./cta";
import { Flip, StepRange } from "./plan-slider";
import { Price } from "./price";

/** Extra storage add-on: 10, 20 or 50 GB. Only Dedicated has published prices. */
export function StorageSlider() {
  const [type, setType] = useState<"shared" | "dedicated">("dedicated");
  const [index, setIndex] = useState(0);
  const step = storageSteps[index];
  const price = step[type];
  const call = price === CALL_FOR_PRICE;
  return (
    <div data-storage-slider className="grid items-center gap-x-12 gap-y-6 rounded-xl border-2 border-adn-line bg-card p-5 sm:p-8 lg:grid-cols-[auto_1fr_auto]">
      <div>
        <h3 className="text-xl font-semibold">Extra storage</h3>
        <div role="group" aria-label="Storage for" className="mt-3 inline-flex rounded-lg border border-field-border p-1">
          {(["shared", "dedicated"] as const).map((t) => <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className="min-h-11 rounded-md px-4 text-[15px] font-semibold text-foreground transition-colors aria-pressed:bg-adn-teal aria-pressed:text-on-dark">{t === "shared" ? "Shared" : "Dedicated"}</button>)}
        </div>
      </div>
      <StepRange label="Extra storage size" steps={storageSteps.map((s) => s.amount)} index={index} onChange={setIndex} valueText={`${step.amount} GB extra storage, ${call ? price : `${price} per month`}`} />
      <p className="lg:w-64 lg:text-right">
        <span className="block font-mono text-lg font-bold text-foreground"><Flip id={`${step.amount}`}>{step.amount}</Flip> GB</span>
        {call ? <a href={contact.hotline.href} className={cta("text")}>{CALL_FOR_PRICE}</a> : <span className="font-heading text-foreground"><Flip id={price}><Price value={price} brand className="text-3xl leading-tight" /></Flip> /monthly</span>}
      </p>
    </div>
  );
}
