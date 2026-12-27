import { ArrowUpRight } from "lucide-react";
import { FaqAccordion } from "@/components/shared/accordion";
import { DomainSearch } from "@/components/shared/domain-search";
import { Section, sheet } from "@/components/v6/kit";
import { LaptopHero } from "@/components/v6/laptop-hero";
import { links } from "@/lib/data/contact";
import { domainFaqs } from "@/lib/data/faq";
import { domainServices } from "@/lib/data/features";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v6", "domains");
const actions = { register: links.domainRegister, transfer: links.domainTransfer, renew: links.login };

export default function Domains() {
  return (
    <>
      <LaptopHero screen="domains" still="laptop-open-front-light" title="Find the right name." lead="Check a domain name, then register it with local support in Bangladesh." onlyStill={<div className={sheet}><DomainSearch version="v6" /></div>} />
      <Section id="services" title="Register, transfer or renew" lead="Prices vary by domain extension and are shown on the portal.">
        <ul className="grid gap-5 md:grid-cols-3">
          {domainServices.map((s) => (
            <li key={s.id}>
              <a href={actions[s.id]} className="group flex h-full flex-col rounded-3xl bg-accent p-7 text-accent-foreground transition-colors hover:bg-adn-teal hover:text-on-dark lg:p-9">
                <h3 className="flex items-center justify-between gap-4 font-heading text-3xl font-semibold tracking-tight">{s.title} <ArrowUpRight aria-hidden className="size-7 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></h3>
                <p className="mt-10">{s.body}</p>
              </a>
            </li>
          ))}
        </ul>
      </Section>
      <Section id="faq" title="Domain questions" mint><div className="max-w-4xl"><FaqAccordion items={domainFaqs} /></div></Section>
    </>
  );
}
