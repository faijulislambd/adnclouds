import { ArrowUpRight } from "lucide-react";
import { FaqAccordion } from "@/components/shared/accordion";
import { DomainSearch } from "@/components/shared/domain-search";
import { Opening, Section } from "@/components/v5/kit";
import { links } from "@/lib/data/contact";
import { domainFaqs } from "@/lib/data/faq";
import { domainServices } from "@/lib/data/features";
import { GlobeScene } from "@/components/shared/three/scene";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v5", "domains");
const actions = { register: links.domainRegister, transfer: links.domainTransfer, renew: links.login };

export default function Domains() {
  return (
    <>
      <Opening title="Say your name" lead="Search for a domain, then register it with local support in Bangladesh." scene={<GlobeScene hero className="h-[260px] lg:h-[420px]" />}><div className="rounded-3xl bg-background p-5 sm:p-7"><DomainSearch version="v5" /></div></Opening>
      <Section id="services" title="After you find it" lead="Prices vary by domain extension and are shown on the portal.">
        <ul className="border-t-2 border-foreground">
          {domainServices.map((s) => (
            <li key={s.id} className="border-b border-border">
              <a href={actions[s.id]} className="group grid grid-cols-[1fr_auto] items-center gap-x-8 gap-y-2 py-7 lg:grid-cols-[1fr_1.3fr_auto]">
                <h3 className="font-heading text-3xl font-bold transition-colors group-hover:text-primary sm:text-4xl">{s.title}</h3>
                <p className="order-3 col-span-2 text-ink-body lg:order-none lg:col-span-1">{s.body}</p>
                <ArrowUpRight aria-hidden className="size-7 text-primary transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </li>
          ))}
        </ul>
      </Section>
      <Section id="faq" title="Domain questions" className="bg-muted"><FaqAccordion items={domainFaqs} /></Section>
    </>
  );
}
