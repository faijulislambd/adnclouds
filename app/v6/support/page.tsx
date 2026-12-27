import { FaqAccordion } from "@/components/shared/accordion";
import { ContactForm } from "@/components/shared/contact-form";
import { cta } from "@/components/shared/cta";
import { Section, sheet } from "@/components/v6/kit";
import { LaptopHero } from "@/components/v6/laptop-hero";
import { SupportScreen } from "@/components/v6/screens";
import { offices } from "@/lib/data/contact";
import { cloudFaqs, domainFaqs } from "@/lib/data/faq";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v6", "support");

export default function Support() {
  return (
    <>
      <LaptopHero screen="support" kind="monitor" still="monitor-desk-light" title="Help from people nearby." lead="Call, email or visit our support team in Bangladesh." onlyStill={<SupportScreen />}><a href="#message" className={cta("solid", "rounded-xl")}>Send a message</a></LaptopHero>
      <Section id="message" title="Send a message">
        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div className={sheet}><ContactForm fieldClassName="rounded-xl" buttonClassName="rounded-xl" /></div>
          <div className="grid content-start gap-8">{offices.map((o) => <address key={o.name} className="text-ink-body not-italic"><h3 className="mb-1 font-semibold text-foreground">{o.name}</h3>{o.address}</address>)}</div>
        </div>
      </Section>
      <Section id="faq" title="Cloud questions" mint><div className="max-w-4xl"><FaqAccordion items={cloudFaqs} /></div></Section>
      <Section id="domain-faq" title="Domain questions"><div className="max-w-4xl"><FaqAccordion items={domainFaqs} /></div></Section>
    </>
  );
}
