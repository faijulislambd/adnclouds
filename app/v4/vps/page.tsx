import { AddonsTable } from "@/components/shared/addons-table";
import { cta } from "@/components/shared/cta";
import { StorageSlider } from "@/components/shared/storage-slider";
import { Cores } from "@/components/v4/cores";
import { PageIntro, Section } from "@/components/v4/kit";
import { ProductsWithCompare, SliderWithCompare } from "@/components/v4/plans";
import { ChipScene } from "@/components/shared/three/scene";
import { pageMeta } from "@/lib/data/nav";
import { operatingSystems } from "@/lib/data/plans";

export const metadata = pageMeta("v4", "vps");

export default function Vps() {
  return (
    <>
      <PageIntro title="A server that answers to you" lead={`Cloud VPS from 1 GB to 128 GB of RAM. Run ${operatingSystems.join(", ")} and more.`} scene={<ChipScene hero className="h-[240px] lg:h-[300px]" />}><a href="#size" className={cta("solid", "rounded-md")}>Set your size</a></PageIntro>
      <Section id="size" title="Set your memory" lead="Look at Shared or Dedicated, or put both side by side."><SliderWithCompare only={["shared", "dedicated"]} both /></Section>
      <Section id="cpu" title="Shared or dedicated CPU" className="border-t border-border"><Cores /></Section>
      <Section id="plans" title="All VPS plans" lead="Billed monthly, with no set-up fee." className="border-t border-border"><ProductsWithCompare only={["shared", "dedicated"]} /></Section>
      <Section id="addons" title="Paid add-ons" className="border-t border-border bg-card dark:bg-muted"><div className="mb-10"><StorageSlider /></div><AddonsTable /></Section>
    </>
  );
}
