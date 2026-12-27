import { cta } from "@/components/shared/cta";
import { featureIcons } from "@/components/shared/icons";
import { PlanSlider } from "@/components/shared/plan-slider";
import { LiveServerScene } from "@/components/shared/three/scene";
import { Band, Section } from "@/components/v3/kit";
import { HostingPlans } from "@/components/shared/plan-sections";
import { hostingFeatures, reasons } from "@/lib/data/features";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v3", "hosting");

export default function Hosting() {
  return (
    <>
      <Band accent="storage" title="Room for your site to grow." lead="SSD web hosting from 2 GB to 320 GB, billed yearly, with free SSL and unlimited bandwidth."><a href="#plans" className={cta("solid", "rounded-none")}>See hosting plans</a></Band>
      <Section id="size" title="Find your size." className="bg-muted"><PlanSlider scene={<LiveServerScene product="hosting" poster="float-server" imageClassName="w-[180px] lg:w-[240px]" className="mb-6 h-[160px] md:h-[240px]" />} only={["hosting"]} /></Section>
      <Section id="plans" title="Four tiers, ten plans." className="scroll-mt-10 bg-muted pt-0! lg:pt-0!"><HostingPlans /></Section>
      <Section id="features" title="What you can do with it.">
        <ul className="grid gap-x-10 border-t-2 border-foreground sm:grid-cols-2 lg:grid-cols-3">
          {hostingFeatures.map((f) => { const Icon = featureIcons[f.id]; return <li key={f.id} className="flex gap-4 border-b border-border py-6"><Icon aria-hidden className="mt-0.5 size-6 shrink-0 text-primary" strokeWidth={1.75} /><div><h3 className="text-lg font-semibold">{f.title}</h3><p className="mt-1 text-ink-body">{f.body}</p></div></li>; })}
        </ul>
      </Section>
      <Section id="why" title="Why businesses choose ADN Cloud." className="pt-0! lg:pt-0!">
        <dl className="border-t-2 border-foreground">{reasons.map((r) => <div key={r.id} className="grid gap-1 border-b border-border py-5 lg:grid-cols-2 lg:gap-12"><dt className="font-heading text-xl font-semibold">{r.title}</dt><dd className="text-ink-body">{r.body}</dd></div>)}</dl>
      </Section>
    </>
  );
}
