import { AddonsTable } from "@/components/shared/addons-table";
import { cta } from "@/components/shared/cta";
import { ProductPlans } from "@/components/shared/plan-sections";
import { TalkToUs } from "@/components/v1/blocks";
import { CoreToggle } from "@/components/v1/core-toggle";
import { PageIntro, Section } from "@/components/v1/kit";
import { PlanSizer } from "@/components/v1/plan-sizer";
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
      <section aria-label="Size your server" className="pb-16 lg:pb-24"><div className="container-site"><h2 className="sr-only">Size your server</h2><PlanSizer initial="shared" only={["shared", "dedicated"]} /></div></section>
      <Section id="cpu" muted title="What you get with each CPU type"><CoreToggle /></Section>
      <Section id="plans" muted title="All VPS plans" lead="Billed monthly, with no set-up fee." className="scroll-mt-16 pt-0! lg:pt-0!"><ProductPlans only={["shared", "dedicated"]} /></Section>
      <Section id="addons" title="Paid add-ons"><AddonsTable /></Section>
      <TalkToUs />
    </>
  );
}
