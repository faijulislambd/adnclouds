import { AddonsTable } from "@/components/shared/addons-table";
import { CoreDiagram } from "@/components/shared/core-diagram";
import { cta } from "@/components/shared/cta";
import { ProductPlans } from "@/components/shared/plan-sections";
import { PlanChassisFlat } from "@/components/shared/plan-chassis";
import { PlanSlider } from "@/components/shared/plan-slider";
import { StorageSlider } from "@/components/shared/storage-slider";
import { Section, sheet } from "@/components/v6/kit";
import { LaptopHero } from "@/components/v6/laptop-hero";
import { pageMeta } from "@/lib/data/nav";
import { operatingSystems, products } from "@/lib/data/plans";

export const metadata = pageMeta("v6", "vps");

export default function Vps() {
  return (
    <>
      <LaptopHero screen="vps" kind="monitor" still="monitor-desk-light" title="Servers sized to your work." lead={`Twelve servers from 1 GB to 128 GB of RAM. Run ${operatingSystems.join(", ")} and more.`}><a href="#plans" className={cta("solid", "rounded-xl")}>See all servers</a></LaptopHero>
      <Section id="size" title="Shared and dedicated, side by side" lead="Move either slider to compare memory, storage and price."><div className={sheet}><PlanSlider only={["shared", "dedicated"]} both scene={<PlanChassisFlat product="vps" theme="light" className="mx-auto mb-8 max-w-[440px]" />} /></div></Section>
      <Section id="cpu" title="Share the cores, or keep them" mint>
        <div className="grid gap-6 md:grid-cols-2">
          {(["shared", "dedicated"] as const).map((k) => <div key={k} className={sheet}><h3 className="text-h3">{products[k].short}</h3><p className="mt-2 mb-6 min-h-20 text-ink-body">{products[k].blurb}</p><CoreDiagram type={k} className="max-sm:[&_span.absolute]:top-1" /></div>)}
        </div>
      </Section>
      <Section id="plans" title="Every server" lead="Billed monthly, with no set-up fee."><ProductPlans only={["shared", "dedicated"]} /></Section>
      <Section id="addons" title="Paid add-ons" mint><div className="mb-12"><StorageSlider /></div><AddonsTable /></Section>
    </>
  );
}
