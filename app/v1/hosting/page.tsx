import { cta } from "@/components/shared/cta";
import { HostingPlans } from "@/components/shared/plan-sections";
import { FeatureGrid, TalkToUs } from "@/components/v1/blocks";
import { PageIntro, Section } from "@/components/v1/kit";
import { PlanSlider } from "@/components/shared/plan-slider";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v1", "hosting");

export default function Hosting() {
  return (
    <>
      <PageIntro
        title="Web hosting that grows with your site"
        lead="Ten plans from 2 GB to 320 GB of SSD storage. Move up when you need more room."
        actions={<a href="#plans" className={cta("solid", "rounded-full")}>See all ten plans</a>}
        image="hosting"
      />
      <Section id="size" muted title="Slide to the size you need" lead="Each stop is a real plan with its real price."><PlanSlider only={["hosting"]} /></Section>
      <Section id="plans" muted title="All hosting plans" className="scroll-mt-16 pt-0! lg:pt-0!" lead="Billed yearly. Every plan includes a free basic SSL certificate, unlimited bandwidth, CloudLinux OS and a 99.9% uptime guarantee by SLA.">
        <HostingPlans />
      </Section>
      <Section id="features" title="Tools for running your website"><FeatureGrid /></Section>
      <TalkToUs />
    </>
  );
}
