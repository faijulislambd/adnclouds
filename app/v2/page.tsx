import { FaqAccordion } from "@/components/shared/accordion";
import { DomainSearch } from "@/components/shared/domain-search";
import { Bento } from "@/components/v2/bento";
import { Configurator } from "@/components/v2/configurator";
import { Section } from "@/components/v2/kit";
import { PlanRails } from "@/components/v2/plan-rail";
import { cloudFaqs } from "@/lib/data/faq";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("");

export default function Home() {
  return (
    <>
      <section className="relative">
        <div aria-hidden className="bg-dots absolute inset-0 [mask-image:linear-gradient(to_bottom,black_30%,transparent)]" />
        <div className="container-site relative pt-28 pb-16 text-center lg:pt-36 lg:pb-24">
          <h1 className="text-display mx-auto max-w-4xl tracking-tight text-balance">Build your server. Watch the price.</h1>
          <p className="text-body-lg mx-auto mt-5 max-w-xl text-muted-foreground">Pick the CPU, memory and system you need, and see the exact monthly cost in Taka before you order.</p>
          <DomainSearch version="v2" label="Need a name first? Search for a domain" className="mx-auto mt-10 max-w-3xl" />
          <div className="mt-6"><h2 className="sr-only">Configure a Cloud VPS</h2><Configurator /></div>
        </div>
      </section>
      <Section id="platform" title="One platform, one dashboard" lead="Hosting, servers, names and certificates from ADN DigiNet, managed in one place."><Bento /></Section>
      <Section id="pricing" title="Pick a plan" lead="Published prices, in Taka, with no set-up fee."><PlanRails /></Section>
      <Section id="faq" title="Common questions"><FaqAccordion items={cloudFaqs} /></Section>
    </>
  );
}
