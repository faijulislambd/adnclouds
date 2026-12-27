import { cta } from "@/components/shared/cta";
import { featureIcons } from "@/components/shared/icons";
import { PageIntro, Section } from "@/components/v4/kit";
import { HostingWithCompare, SliderWithCompare } from "@/components/v4/plans";
import { hostingFeatures } from "@/lib/data/features";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v4", "hosting");

export default function Hosting() {
  return (
    <>
      <PageIntro title="Hosting with the controls in reach" lead="SSD storage from 2 GB to 320 GB on CloudLinux OS, with cPanel, free SSL and unlimited bandwidth." image="hosting"><a href="#plans" className={cta("solid", "rounded-md")}>See all ten plans</a></PageIntro>
      <Section id="size" title="Set your storage" lead="Every stop is a plan you can order."><SliderWithCompare only={["hosting"]} /></Section>
      <Section id="plans" title="All hosting plans" lead="Billed yearly." className="border-t border-border"><HostingWithCompare /></Section>
      <Section id="features" title="On your control panel" className="border-t border-border bg-card dark:bg-muted">
        <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {hostingFeatures.map((f) => { const Icon = featureIcons[f.id]; return <li key={f.id} className="flex gap-4 border-t border-border py-5"><Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" /><div><h3 className="font-semibold">{f.title}</h3><p className="mt-1 text-[15px] text-ink-body">{f.body}</p></div></li>; })}
        </ul>
      </Section>
    </>
  );
}
