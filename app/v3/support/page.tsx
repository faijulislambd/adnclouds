import { FaqAccordion } from "@/components/shared/accordion";
import { ContactForm } from "@/components/shared/contact-form";
import { Band, Section } from "@/components/v3/kit";
import { contact, offices } from "@/lib/data/contact";
import { cloudFaqs, domainFaqs } from "@/lib/data/faq";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v3", "support");
const question = "text-lg sm:text-xl py-5";

export default function Support() {
  return (
    <>
      <Band image="support-headset" title="People behind the machines." lead="Call or write to our support team in Bangladesh.">
        <ul className="grid border-t border-border ">{Object.values(contact).map((c) => <li key={c.href} className="border-b border-border"><a href={c.href} className="flex min-h-20 items-center font-mono text-xl font-bold text-foreground hover:text-primary">{c.label}</a></li>)}</ul>
      </Band>
      <Section id="message" title="Write to us.">
        <div className="grid gap-14 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
          <ContactForm fieldClassName="rounded-none" buttonClassName="rounded-none" />
          <div className="grid content-start gap-10">{offices.map((o) => <address key={o.name} className="border-t-2 border-foreground pt-5 not-italic"><h3 className="font-heading text-2xl font-semibold">{o.name}</h3><p className="mt-2 text-ink-body">{o.address}</p></address>)}</div>
        </div>
      </Section>
      <Section id="cloud-faq" title="Cloud questions." className="bg-muted"><FaqAccordion items={cloudFaqs} className="border-t-2 border-foreground" questionClassName={question} /></Section>
      <Section id="domain-faq" title="Domain questions."><FaqAccordion items={domainFaqs} className="border-t-2 border-foreground" questionClassName={question} /></Section>
    </>
  );
}
