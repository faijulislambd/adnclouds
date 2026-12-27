import { AddonsTable } from "@/components/shared/addons-table";
import { cta } from "@/components/shared/cta";
import { ProductPlans } from "@/components/shared/plan-sections";
import { TalkToUs } from "@/components/v1/blocks";
import { CoreToggle } from "@/components/v1/core-toggle";
import { PageIntro, Section } from "@/components/v1/kit";
import { PlanSlider } from "@/components/shared/plan-slider";
import { StorageSlider } from "@/components/shared/storage-slider";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v1", "vps");

export default function Vps() {
  return (
    <>
      <PageIntro
        title="Your own server, without buying one"
        lead="Choose shared CPU to keep costs low, or reserve processor cores for steady performance. Runs Ubuntu, CentOS, Debian and more."
        actions={<a href="#plans" className={cta("solid", "rounded-full")}>See all VPS plans</a>}
        image="vps-chip"
      />
      <Section id="size" muted title="Size your server" lead="Each stop is a real plan with its real price."><PlanSlider only={["shared", "dedicated"]} both /></Section>
      <Section id="cpu" title="What you get with each CPU type"><CoreToggle /></Section>
      <Section id="plans" muted title="All VPS plans" lead="Billed monthly, with no set-up fee." className="scroll-mt-16"><ProductPlans only={["shared", "dedicated"]} /></Section>
      <Section id="addons" title="Paid add-ons"><div className="mb-10"><StorageSlider /></div><AddonsTable /></Section>
      <TalkToUs />
    </>
  );
}
