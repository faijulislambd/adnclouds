import { AddOnsTable } from "@/components/shared/addons-table";
import { cta } from "@/components/shared/cta";
import { PlanGrid, TalkToUs } from "@/components/v1/blocks";
import { CoreToggle } from "@/components/v1/core-toggle";
import { PageIntro, Section } from "@/components/v1/kit";
import { PlanSizer } from "@/components/v1/plan-sizer";
import { pageMeta } from "@/lib/data/nav";
import { dedicatedPlans, sharedPlans } from "@/lib/data/plans";

export const metadata = pageMeta("v1", "vps");

export default function Vps() {
  return (
    <>
      <PageIntro
        title="Your own server, without buying one"
        lead="Choose shared CPU to keep costs low, or reserve processor cores for steady performance. Runs Ubuntu, CentOS, Debian and more."
        actions={<><a href="#shared" className={cta("solid", "rounded-full")}>Shared plans</a><a href="#dedicated" className={cta("outline", "rounded-full")}>Dedicated plans</a></>}
        image="vps-chip"
      />
      <section aria-label="Size your server" className="pb-16 lg:pb-24"><div className="container-site"><h2 className="sr-only">Size your server</h2><PlanSizer initial="shared" only={["shared", "dedicated"]} /></div></section>
      <Section id="cpu" muted title="What you get with each CPU type"><CoreToggle /></Section>
      <Section id="shared" title="Shared plans" lead="Billed monthly." className="scroll-mt-16"><PlanGrid plans={sharedPlans} /></Section>
      <Section id="dedicated" muted title="Dedicated plans" lead="Billed monthly." className="scroll-mt-16"><PlanGrid plans={dedicatedPlans} /></Section>
      <Section id="addons" title="Paid add-ons"><AddOnsTable look="pill" /></Section>
      <TalkToUs />
    </>
  );
}
