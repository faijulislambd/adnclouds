import { ArrowLeftRight, RefreshCw, Search } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { DomainSearch } from "@/components/shared/domain-search";
import { TalkToUs } from "@/components/v1/blocks";
import { PageIntro, Section } from "@/components/v1/kit";
import { TwoPaneFaq } from "@/components/v1/two-pane-faq";
import { links } from "@/lib/data/contact";
import { defaultTlds, domainServices } from "@/lib/data/features";
import { domainFaqs } from "@/lib/data/faq";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v1", "domains");

const icons = { register: Search, transfer: ArrowLeftRight, renew: RefreshCw };
const actions = { register: ["Register a domain", links.domainRegister], transfer: ["Transfer a domain", links.domainTransfer], renew: ["Log in to renew", links.login] };

export default function Domains() {
  return (
    <>
      <PageIntro image="domains" title="Find the name your customers will remember" lead="Search for a domain, then register it with local support in Bangladesh." />
      <section aria-label="Search for a domain" className="pb-16 lg:pb-24">
        <div className="container-site">
          <div className="rounded-[28px] border border-border bg-card p-5 shadow-raised sm:p-8"><DomainSearch version="v1" /></div>
          <p aria-hidden className="mt-12 flex flex-wrap gap-x-10 gap-y-2 font-heading text-4xl font-bold text-primary sm:text-6xl">{defaultTlds.map((t) => <span key={t}>{t}</span>)}</p>
          <p className="mt-4 text-ink-body">Prices vary by domain extension and are shown on the portal.</p>
        </div>
      </section>
      <Section id="services" muted title="Already have a domain?" lead="Bring it with you, or renew it before it expires.">
        <ul className="grid gap-4 md:grid-cols-3">
          {domainServices.map((s) => {
            const Icon = icons[s.id];
            const [label, href] = actions[s.id];
            return (
              <li key={s.id} className="flex flex-col rounded-3xl border border-border bg-card p-7">
                <Icon aria-hidden className="size-6 text-primary" />
                <h3 className="text-h3 mt-5">{s.title}</h3>
                <p className="mt-2 mb-5 text-ink-body">{s.body}</p>
                <a href={href} className={cta("outline", "mt-auto rounded-full")}>{label}</a>
              </li>
            );
          })}
        </ul>
      </Section>
      <Section id="faq" title="Domain questions"><TwoPaneFaq items={domainFaqs} /></Section>
      <TalkToUs title="Need help with a domain?" body="Our local team can help you register, transfer or renew." />
    </>
  );
}
