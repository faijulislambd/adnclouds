import { AddOnsTable } from "@/components/shared/addons-table";
import { cta } from "@/components/shared/cta";
import { PlanGrid, TalkToUs } from "@/components/v1/blocks";
import { CoreToggle } from "@/components/v1/core-toggle";
import { PageIntro, Section } from "@/components/v1/kit";
import { PlanSizer } from "@/components/v1/plan-sizer";
import { pageMeta } from "@/lib/data/nav";
import { dedicatedPlans, operatingSystems, sharedPlans } from "@/lib/data/plans";

export const metadata = pageMeta("vps");

export default function Vps() {
  return (
    <>
      <PageIntro
        title="Your own server, without buying one"
        lead="Choose shared CPU to keep costs low, or reserve processor cores for steady performance."
        actions={<><a href="#shared" className={cta("solid", "rounded-full")}>Shared plans</a><a href="#dedicated" className={cta("outline", "rounded-full")}>Dedicated plans</a></>}
        aside={
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
            <h2 className="text-lg font-semibold">Runs the system you know</h2>
            <ul className="mt-4 border-t border-border">{operatingSystems.map((os) => <li key={os} className="border-b border-border py-3 font-mono text-xl font-medium">{os}</li>)}</ul>
            <p className="mt-4 text-ink-body">Storage expansion takes minutes, with zero data loss.</p>
          </div>
        }
      />
      <section aria-label="Size your server" className="pb-16 lg:pb-24"><div className="container-site"><PlanSizer initial="shared" only={["shared", "dedicated"]} /></div></section>
      <Section id="cpu" muted title="What you get with each CPU type"><CoreToggle /></Section>
      <Section id="shared" title="Shared plans" lead="Billed monthly." className="scroll-mt-16"><PlanGrid plans={sharedPlans} /></Section>
      <Section id="dedicated" muted title="Dedicated plans" lead="Billed monthly." className="scroll-mt-16"><PlanGrid plans={dedicatedPlans} /></Section>
      <Section id="addons" title="Paid add-ons"><AddOnsTable look="pill" /></Section>
      <TalkToUs />
    </>
  );
}
