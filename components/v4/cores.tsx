"use client";

import { useState } from "react";
import { CoreDiagram } from "@/components/shared/core-diagram";

const copy = {
  shared: { title: "Shared", body: "CPU time is shared with other servers. Cost-effective and flexible, and a good fit for growing websites." },
  dedicated: { title: "Dedicated", body: "A dedicated core is a physical CPU core reserved exclusively for your hosting needs." },
};

/** One switch, two CPU types. */
export function Cores() {
  const [type, setType] = useState<"shared" | "dedicated">("shared");
  return (
    <div className="grid items-center gap-10 rounded-xl border border-border bg-card p-5 sm:p-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
      <CoreDiagram type={type} coreClassName="rounded-md aspect-[4/3]" />
      <div>
        <div role="group" aria-label="CPU type" className="grid gap-3">
          {(["shared", "dedicated"] as const).map((t) => (
            <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className="rounded-lg border-2 border-border p-5 text-left transition-colors hover:border-field-border aria-pressed:border-primary aria-pressed:bg-accent">
              <span className="block font-heading text-xl font-semibold text-foreground">{copy[t].title}</span>
              <span className="mt-1 block font-sans text-foreground/85">{copy[t].body}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
