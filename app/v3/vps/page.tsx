import { AddOnsTable } from "@/components/shared/addons-table";
import { cta } from "@/components/shared/cta";
import { Band, Section } from "@/components/v3/kit";
import { ProductBrowser } from "@/components/v3/plan-browser";
import { pageMeta } from "@/lib/data/nav";
import { operatingSystems } from "@/lib/data/plans";

export const metadata = pageMeta("v3", "vps");

const types = [
  { name: "Shared", body: "Flexible, cost-effective servers. CPU time is shared with other servers on the same host.", points: ["Cost-effective", "Flexible", "Suited to growing websites"] },
  { name: "Dedicated", body: "A dedicated core is a physical CPU core reserved exclusively for your hosting needs.", points: ["Reserved cores", "Full control", "High-performance workloads"] },
];

export default function Vps() {
  return (
    <>
      <Band accent="cores" title="Every core, working for you." lead="Cloud VPS with shared or dedicated CPU, from 1 GB to 128 GB of RAM."><a href="#plans" className={cta("solid", "rounded-none")}>See VPS plans</a></Band>
      <Section id="types" title="Two ways to run a server.">
        <div className="grid gap-12 md:grid-cols-2">
          {types.map((t) => <div key={t.name} className="border-t-2 border-foreground pt-6"><h3 className="font-heading text-3xl font-semibold">{t.name}</h3><p className="text-body-lg mt-3 text-ink-body">{t.body}</p><ul className="mt-6">{t.points.map((p) => <li key={p} className="border-t border-border py-3 font-medium">{p}</li>)}</ul></div>)}
        </div>
        <p className="text-body-lg mt-12 text-ink-body">Runs {operatingSystems.join(", ")} and more. Storage expansion takes minutes, with zero data loss.</p>
      </Section>
      <Section id="plans" title="Pick your size." className="scroll-mt-10 pt-0! lg:pt-0!"><ProductBrowser only={["shared", "dedicated"]} initial="shared" /></Section>
      <Section id="addons" title="Add more when you need it." className="bg-muted"><AddOnsTable look="line" /></Section>
    </>
  );
}
