import { cta } from "@/components/shared/cta";
import { featureIcons } from "@/components/shared/icons";
import { HostingPlans } from "@/components/shared/plan-sections";
import { PlanSlider } from "@/components/shared/plan-slider";
import { Opening, Section } from "@/components/v5/kit";
import { hostingFeatures } from "@/lib/data/features";
import { LiveServerScene } from "@/components/shared/three/scene";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v5", "hosting");

export default function Hosting() {
  return (
    <>
      <Opening title="Room for your website" lead="Ten web hosting plans, from 2 GB to 320 GB of SSD storage, on CloudLinux OS with a 99.9% uptime guarantee by SLA." scene={<LiveServerScene product="hosting" poster="hosting" hero className="h-[260px] lg:h-[420px]" />}><a href="#plans" className={cta("solid", "rounded-full px-7")}>Compare all ten</a></Opening>
      <Section id="size" title="How much room do you need?" wide><PlanSlider only={["hosting"]} /></Section>
      <Section id="plans" title="Every hosting plan" lead="Billed yearly." wide className="bg-muted"><HostingPlans /></Section>
      <Section id="features" title="What moves in with you">
        <ul className="border-t-2 border-foreground sm:columns-2 sm:gap-x-12">
          {hostingFeatures.map((f) => { const Icon = featureIcons[f.id]; return <li key={f.id} className="flex break-inside-avoid gap-4 border-b border-border py-5"><Icon aria-hidden className="mt-1 size-5 shrink-0 text-primary" /><div><h3 className="font-semibold">{f.title}</h3><p className="mt-1 text-[15px] leading-6 text-ink-body">{f.body}</p></div></li>; })}
        </ul>
      </Section>
    </>
  );
}
