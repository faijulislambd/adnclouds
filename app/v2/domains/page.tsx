import { FaqAccordion } from "@/components/shared/accordion";
import { cta } from "@/components/shared/cta";
import { DomainSearch } from "@/components/shared/domain-search";
import { Console, PageIntro, Section } from "@/components/v2/kit";
import { links } from "@/lib/data/contact";
import { domainFaqs } from "@/lib/data/faq";
import { domainServices } from "@/lib/data/features";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v2", "domains");
const actions = { register: ["Open the portal", links.domainRegister], transfer: ["Start a transfer", links.domainTransfer], renew: ["Log in to renew", links.login] };

export default function Domains() {
  return (
    <>
      <PageIntro title="Claim your name" lead="Search, register, transfer and renew domains with local support in Bangladesh.">
        <Console title="Domain search" className="mx-auto max-w-4xl"><div className="p-5 sm:p-8"><DomainSearch version="v2" /></div></Console>
      </PageIntro>
      <Section id="services" title="Manage a domain" lead="Prices vary by domain extension and are shown on the portal.">
        <ul className="overflow-hidden rounded-lg border border-border bg-card">
          {domainServices.map((s) => <li key={s.id} className="grid gap-3 border-b border-border p-6 last:border-b-0 md:grid-cols-[12rem_1fr_12rem] md:items-center"><h3 className="text-h3">{s.title}</h3><p className="text-muted-foreground">{s.body}</p><a href={actions[s.id][1]} className={cta("outline", "rounded-md")}>{actions[s.id][0]}</a></li>)}
        </ul>
      </Section>
      <Section id="faq" title="Domain questions"><FaqAccordion items={domainFaqs} /></Section>
    </>
  );
}
