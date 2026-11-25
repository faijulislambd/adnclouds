"use client";

import { useState } from "react";
import { HardDrive, Info, KeyRound, LayoutDashboard, Network, Phone } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionHeader } from "@/components/site/primitives";
import { addOns, CALL_FOR_PRICE } from "@/lib/content/plans";
import { contact } from "@/lib/content/site";

type IconT = React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
const iconFor = (item: string): IconT =>
  item.startsWith("Extra Storage") ? HardDrive : item.startsWith("Load") ? Network : item.startsWith("cPanel") ? LayoutDashboard : KeyRound;

const copy = {
  shared: "Boost Your Experience With Shared Paid Add-Ons for Enhanced Features",
  dedicated: "Enhance Your Experience With Dedicated Paid Add-Ons for Advanced Features",
};

export function AddOns() {
  const [tab, setTab] = useState<"shared" | "dedicated">("shared");
  return (
    <section id="addons" aria-labelledby="addons-title" className="section-pad scroll-mt-16">
      <div className="container-site">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader id="addons-title" eyebrow="Paid Add-ons" title="Power-Ups for Your Server" lead={copy[tab]} />
          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
            <TabsList className="h-auto! rounded-xl border border-border bg-surface-mint p-1">
              <TabsTrigger value="shared" className="h-10 rounded-lg px-4 font-heading text-[15px] font-semibold data-active:text-teal-900">
                Shared add-ons
              </TabsTrigger>
              <TabsTrigger value="dedicated" className="h-10 rounded-lg px-4 font-heading text-[15px] font-semibold data-active:text-teal-900">
                Dedicated add-ons
              </TabsTrigger>
            </TabsList>
            {/* Panels are rendered below the header for layout; Tabs keeps ARIA wiring. */}
            <TabsContent value="shared" className="hidden" />
            <TabsContent value="dedicated" className="hidden" />
          </Tabs>
        </div>

        <p className="mt-8 flex items-start gap-2.5 rounded-xl bg-surface-mint px-4 py-3 text-sm text-ink-body">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-green-strong" />
          To add these items, please first select a package from the options above, and then proceed to add the desired
          items from your cart.
        </p>

        <div className="mt-6 overflow-hidden rounded-2xl border border-border">
          <div className="hidden grid-cols-[1fr_auto] bg-surface-mint px-6 py-3.5 font-heading text-sm font-semibold text-teal-900 sm:grid">
            <span>Item</span>
            <span>Price per Month (Items can be added from the cart)</span>
          </div>
          <ul aria-label={`${tab === "shared" ? "Shared" : "Dedicated"} add-ons`}>
            {addOns.map((a) => {
              const price = a[tab];
              const Icon = iconFor(a.item);
              return (
                <li
                  key={a.item}
                  className="flex flex-col gap-1.5 border-t border-border px-5 py-4 first:border-t-0 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:first:border-t"
                >
                  <span className="flex items-center gap-3 font-medium text-ink">
                    <Icon aria-hidden className="size-5 shrink-0 text-brand-green-strong" />
                    {a.item}
                  </span>
                  {price === CALL_FOR_PRICE ? (
                    <a
                      href={contact.hotline.href}
                      className="inline-flex items-center gap-1.5 self-end font-heading text-[15px] font-semibold text-brand-green-strong hover:underline sm:self-auto"
                    >
                      <Phone aria-hidden className="size-4" /> {CALL_FOR_PRICE}
                    </a>
                  ) : (
                    <span className="self-end font-heading text-lg font-semibold text-ink tabular-nums sm:self-auto">{price}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
