import { FaqAccordion } from "@/components/shared/accordion";
import { cta } from "@/components/shared/cta";
import { DomainSearch } from "@/components/shared/domain-search";
import { PageIntro, Panel, Section } from "@/components/v4/kit";
import { links } from "@/lib/data/contact";
import { domainFaqs } from "@/lib/data/faq";
import { domainServices } from "@/lib/data/features";
import { GlobeScene } from "@/components/shared/three/scene";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v4", "domains");
const actions = { register: ["Register a domain", links.domainRegister], transfer: ["Transfer a domain", links.domainTransfer], renew: ["Log in to renew", links.login] };

export default function Domains() {
  return (
    <>
      <PageIntro title="Put your name on the network" lead="Search for a domain, then register it with local support in Bangladesh." scene={<GlobeScene hero className="h-[240px] lg:h-[360px]" />}><DomainSearch version="v4" /></PageIntro>
      <Section id="services" title="Every stage of a domain" lead="Prices vary by domain extension and are shown on the portal.">
        <div className="grid gap-4 md:grid-cols-3">{domainServices.map((s) => <Panel key={s.id} title={s.title} className="flex flex-col"><div className="flex flex-1 flex-col p-5"><p className="mb-6 text-ink-body">{s.body}</p><a href={actions[s.id][1]} className={cta("outline", "mt-auto rounded-md")}>{actions[s.id][0]}</a></div></Panel>)}</div>
      </Section>
      <Section id="faq" title="Domain questions" className="pt-0! lg:pt-0!"><FaqAccordion items={domainFaqs} /></Section>
    </>
  );
}
