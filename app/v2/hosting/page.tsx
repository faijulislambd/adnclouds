import { cta } from "@/components/shared/cta";
import { featureIcons, reasonIcons } from "@/components/shared/icons";
import { PlanSlider } from "@/components/shared/plan-slider";
import { Console, PageIntro, Section } from "@/components/v2/kit";
import { PlanRail } from "@/components/v2/plan-rail";
import { hostingFeatures, reasons } from "@/lib/data/features";
import { pageMeta } from "@/lib/data/nav";
import { hostingPlans, hostingTiers } from "@/lib/data/plans";

export const metadata = pageMeta("v2", "hosting");

export default function Hosting() {
  return (
    <>
      <PageIntro title="Web hosting from 2 GB to 320 GB" lead="SSD storage on CloudLinux OS, with free SSL and unlimited bandwidth on every plan.">
        <div className="flex flex-wrap justify-center gap-2">{hostingTiers.map((t) => <a key={t} href={`#${t.split(" ")[1].toLowerCase()}`} className={cta("outline", "rounded-md")}>{t.replace("Hosting ", "")}</a>)}</div>
      </PageIntro>
      <Section id="size" title="Find your size" lead="Every stop is a plan you can order, at its published price in Taka."><PlanSlider only={["hosting"]} /></Section>
      {hostingTiers.map((t) => <Section key={t} id={t.split(" ")[1].toLowerCase()} title={t} className="scroll-mt-16 py-12! lg:py-16!"><PlanRail plans={hostingPlans.filter((p) => p.tier === t)} label={t} /></Section>)}
      <Section id="features" title="Included tools" lead="Everything you need to run, protect and grow a website.">
        <Console title="Hosting features">
          <dl className="grid md:grid-cols-2 md:[&>*:nth-child(odd)]:border-r">
            {hostingFeatures.map((f) => {
              const Icon = featureIcons[f.id];
              return <div key={f.id} className="border-b border-border p-5"><dt className="flex items-center gap-3 font-medium text-foreground"><Icon aria-hidden className="size-5 text-primary" />{f.title}</dt><dd className="mt-1 pl-8 text-[15px] text-muted-foreground">{f.body}</dd></div>;
            })}
          </dl>
        </Console>
      </Section>
      <Section id="why" title="Why ADN Cloud">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{reasons.map((r) => { const Icon = reasonIcons[r.id]; return <li key={r.id} className="rounded-lg border border-border bg-card p-5"><Icon aria-hidden className="size-5 text-primary" /><h3 className="mt-6 font-semibold">{r.title}</h3><p className="mt-1 text-[15px] text-muted-foreground">{r.body}</p></li>; })}</ul>
      </Section>
    </>
  );
}
