import { FaqAccordion } from "@/components/shared/accordion";
import { cta } from "@/components/shared/cta";
import { DomainSearch } from "@/components/shared/domain-search";
import { Band, Section } from "@/components/v3/kit";
import { links } from "@/lib/data/contact";
import { domainFaqs } from "@/lib/data/faq";
import { domainServices } from "@/lib/data/features";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v3", "domains");
const actions = { register: ["Register a domain", links.domainRegister], transfer: ["Transfer a domain", links.domainTransfer], renew: ["Log in to renew", links.login] };

export default function Domains() {
  return (
    <>
      <Band accent="tlds" title="Own your name online." lead="Search for a domain and register it with local support in Bangladesh."><DomainSearch version="v3" dark /></Band>
      <Section id="services" title="For as long as you own it." lead="Prices vary by domain extension and are shown on the portal.">
        <ul className="grid gap-10 md:grid-cols-3">
          {domainServices.map((s) => <li key={s.id} className="flex flex-col border-t-2 border-foreground pt-6"><h3 className="font-heading text-3xl font-semibold">{s.title}</h3><p className="mt-3 mb-6 text-ink-body">{s.body}</p><a href={actions[s.id][1]} className={cta("outline", "mt-auto rounded-none")}>{actions[s.id][0]}</a></li>)}
        </ul>
      </Section>
      <Section id="faq" title="About domains." className="bg-muted"><FaqAccordion items={domainFaqs} className="border-t-2 border-foreground" questionClassName="text-lg sm:text-2xl py-5" /></Section>
    </>
  );
}
