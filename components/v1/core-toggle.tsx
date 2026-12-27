"use client";

import { useState } from "react";
import { CoreDiagram } from "@/components/shared/core-diagram";
import { SlidingTabs } from "@/components/shared/sliding-tabs";

const copy = {
  shared: { title: "You share the cores", body: "Shared Hosting offers flexible, cost-effective solutions with reliable performance and easy management for your business needs." },
  dedicated: { title: "The cores are yours", body: "A dedicated core is a physical CPU core reserved exclusively for your hosting needs. You get high-performance resources, full control and room to scale." },
};

export function CoreToggle() {
  const [type, setType] = useState<"shared" | "dedicated">("shared");
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <CoreDiagram type={type} />
      <SlidingTabs label="CPU type" value={type} onChange={setType} items={[{ value: "shared", label: "Shared" }, { value: "dedicated", label: "Dedicated" }]} panelClassName="min-h-44">
        <h3 className="text-h3">{copy[type].title}</h3>
        <p className="text-body-lg mt-3 max-w-prose text-ink-body">{copy[type].body}</p>
      </SlidingTabs>
    </div>
  );
}
