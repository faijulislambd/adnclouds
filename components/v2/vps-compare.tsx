"use client";

import { useState } from "react";
import { CoreDiagram } from "@/components/shared/core-diagram";
import { SlidingTabs } from "@/components/shared/sliding-tabs";

const points = {
  shared: ["Cost-effective", "Flexible", "Suited to growing websites and businesses"],
  dedicated: ["Cores reserved only for you", "Full control", "Built for high-performance workloads"],
};

export function VpsCompare() {
  const [type, setType] = useState<"shared" | "dedicated">("dedicated");
  return (
    <SlidingTabs look="segment" label="CPU type" value={type} onChange={setType} items={[{ value: "shared", label: "Shared" }, { value: "dedicated", label: "Dedicated" }]}>
      <div className="grid items-center gap-10 rounded-lg border border-border bg-card p-6 lg:grid-cols-[1.4fr_1fr] lg:p-10">
        <CoreDiagram type={type} coreClassName="rounded-md aspect-[3/2]" />
        <ul>{points[type].map((p) => <li key={p} className="border-b border-border py-4 font-heading text-lg font-medium text-foreground last:border-b-0">{p}</li>)}</ul>
      </div>
    </SlidingTabs>
  );
}
