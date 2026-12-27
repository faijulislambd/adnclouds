import { AddonsTable } from "@/components/shared/addons-table";
import { PlanSlider } from "@/components/shared/plan-slider";
import { StorageSlider } from "@/components/shared/storage-slider";
import { Configurator } from "@/components/v2/configurator";
import { PageIntro, Section } from "@/components/v2/kit";
import { PlanRails } from "@/components/v2/plan-rail";
import { VpsCompare } from "@/components/v2/vps-compare";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v2", "vps");

export default function Vps() {
  return (
    <>
      <PageIntro title="Cloud VPS, sized by you" lead="Three choices decide your server. The price updates with each one."><h2 className="sr-only">Configure a Cloud VPS</h2><Configurator /></PageIntro>
      <Section id="compare" title="Shared or dedicated CPU?" lead="A dedicated core is a physical CPU core reserved exclusively for your hosting needs."><VpsCompare /></Section>
      <Section id="size" title="Slide through the sizes" lead="Look at one type, or both side by side."><PlanSlider only={["shared", "dedicated"]} both /></Section>
      <Section id="plans" title="Every VPS plan"><PlanRails only={["shared", "dedicated"]} initial="shared" /></Section>
      <Section id="addons" title="Paid add-ons" lead="Extra storage, load balancing and cPanel accounts."><div className="mb-10"><StorageSlider /></div><AddonsTable /></Section>
    </>
  );
}
