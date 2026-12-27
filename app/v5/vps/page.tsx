import { AddonsTable } from "@/components/shared/addons-table";
import { CoreDiagram } from "@/components/shared/core-diagram";
import { cta } from "@/components/shared/cta";
import { ProductPlans } from "@/components/shared/plan-sections";
import { PlanSlider } from "@/components/shared/plan-slider";
import { StorageSlider } from "@/components/shared/storage-slider";
import { Opening, Section } from "@/components/v5/kit";
import { ChipScene } from "@/components/shared/three/scene";
import { pageMeta } from "@/lib/data/nav";
import { operatingSystems, products } from "@/lib/data/plans";

export const metadata = pageMeta("v5", "vps");

export default function Vps() {
  return (
    <>
      <Opening title="A whole server, your way" lead={`Twelve servers from 1 GB to 128 GB of RAM. Run ${operatingSystems.join(", ")} and more.`} scene={<ChipScene hero className="h-[260px] lg:h-[420px]" />}><a href="#size" className={cta("solid", "rounded-full px-7")}>Pick your memory</a></Opening>
      <Section id="size" title="How much memory?" lead="See one kind of server, or both side by side." wide><PlanSlider only={["shared", "dedicated"]} both /></Section>
      <Section id="cpu" title="Share the cores, or keep them" className="bg-muted">
        <div className="grid gap-x-12 gap-y-14 md:grid-cols-2">
          {(["shared", "dedicated"] as const).map((k) => <div key={k}><h3 className="text-h3">{products[k].short}</h3><p className="mt-2 mb-6 min-h-20 text-ink-body">{products[k].blurb}</p><CoreDiagram type={k} coreClassName="bg-background" /></div>)}
        </div>
      </Section>
      <Section id="plans" title="Every server" lead="Billed monthly, with no set-up fee." wide><ProductPlans only={["shared", "dedicated"]} /></Section>
      <Section id="addons" title="Paid add-ons" wide className="bg-muted"><div className="mb-12"><StorageSlider /></div><AddonsTable /></Section>
    </>
  );
}
