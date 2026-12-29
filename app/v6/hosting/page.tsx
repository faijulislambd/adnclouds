import { cta } from "@/components/shared/cta";
import { featureIcons } from "@/components/shared/icons";
import { HostingPlans } from "@/components/shared/plan-sections";
import { PlanChassisFlat } from "@/components/shared/plan-chassis";
import { PlanSlider } from "@/components/shared/plan-slider";
import { Section, sheet } from "@/components/v6/kit";
import { LaptopHero } from "@/components/v6/laptop-hero";
import { hostingFeatures } from "@/lib/data/features";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v6", "hosting");

export default function Hosting() {
  return (
    <>
      <LaptopHero screen="hosting" still="laptop-open-angle-light" title="Web hosting with room to grow." lead="Ten cPanel plans, from 2 GB to 320 GB of SSD storage, on CloudLinux OS with a 99.9% uptime guarantee by SLA."><a href="#plans" className={cta("solid", "rounded-xl")}>See all ten plans</a></LaptopHero>
      <Section id="size" title="Slide to the space you need"><div className={sheet}><PlanSlider only={["hosting"]} scene={<PlanChassisFlat product="hosting" theme="light" className="mx-auto mb-8 max-w-[440px]" />} /></div></Section>
      <Section id="plans" title="Every hosting plan" lead="Billed yearly." mint><HostingPlans /></Section>
      <Section id="features" title="Included with your hosting">
        <ul className="grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {hostingFeatures.map((f) => { const Icon = featureIcons[f.id]; return <li key={f.id} className="flex gap-4"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground"><Icon aria-hidden className="size-5" /></span><div><h3 className="font-semibold text-foreground">{f.title}</h3><p className="mt-1 text-[15px] leading-6 text-ink-body">{f.body}</p></div></li>; })}
        </ul>
      </Section>
    </>
  );
}
