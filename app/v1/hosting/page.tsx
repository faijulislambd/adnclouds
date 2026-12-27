import { cta } from "@/components/shared/cta";
import { Price } from "@/components/shared/price";
import { FeatureGrid, PlanGrid, TalkToUs } from "@/components/v1/blocks";
import { PageIntro, Section } from "@/components/v1/kit";
import { PlanSizer } from "@/components/v1/plan-sizer";
import { pageMeta } from "@/lib/data/nav";
import { hostingPlans, hostingTiers } from "@/lib/data/plans";

export const metadata = pageMeta("hosting");

export default function Hosting() {
  return (
    <>
      <PageIntro
        title="Web hosting that grows with your site"
        lead="Ten plans from 2 GB to 320 GB of SSD storage. Move up when you need more room."
        actions={<a href="#plans" className={cta("solid", "rounded-full")}>See all ten plans</a>}
        aside={
          <dl className="border-t-2 border-foreground">
            {hostingTiers.map((t) => {
              const first = hostingPlans.find((p) => p.tier === t)!;
              return <div key={t} className="flex min-h-14 items-center justify-between gap-4 border-b border-border"><dt className="font-medium">{t}</dt><dd className="text-sm text-muted-foreground">from <Price value={first.price} className="text-lg text-foreground" /> /{first.period}</dd></div>;
            })}
          </dl>
        }
      />
      <section aria-label="Size your plan" className="pb-16 lg:pb-24"><div className="container-site"><PlanSizer headingLevel="h2" only={["hosting"]} /></div></section>
      <Section id="plans" muted title="All hosting plans" className="scroll-mt-16" lead="Billed yearly. Every plan includes a free basic SSL certificate, unlimited bandwidth, CloudLinux OS and a 99.9% uptime guarantee by SLA.">
        <div className="grid gap-14">
          {hostingTiers.map((t) => (
            <div key={t}><h3 className="text-h3 mb-5">{t}</h3><PlanGrid plans={hostingPlans.filter((p) => p.tier === t)} headingLevel="h4" /></div>
          ))}
        </div>
      </Section>
      <Section id="features" title="Tools for running your website"><FeatureGrid /></Section>
      <TalkToUs />
    </>
  );
}
