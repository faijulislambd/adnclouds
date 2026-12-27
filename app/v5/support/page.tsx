import { FaqAccordion } from "@/components/shared/accordion";
import { ContactForm } from "@/components/shared/contact-form";
import { Opening, Section } from "@/components/v5/kit";
import { contact, offices } from "@/lib/data/contact";
import { cloudFaqs, domainFaqs } from "@/lib/data/faq";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v5", "support");
const channels = [["Hotline", contact.hotline], ["Mobile", contact.mobile], ["Email", contact.email]] as const;

export default function Support() {
  return (
    <>
      <Opening title="Ask a person" lead="Call, email or visit our support team in Bangladesh." image="support-headset" />
      <Section id="contact" title="Reach us">
        <ul className="border-t-2 border-foreground">{channels.map(([name, c]) => <li key={name} className="border-b border-border"><a href={c.href} className="grid min-h-20 items-center gap-x-8 py-4 hover:text-primary sm:grid-cols-[8rem_1fr]"><span className="text-ink-body">{name}</span><span className="min-w-0 font-heading text-2xl font-bold tracking-tight break-words sm:text-4xl">{c.label}</span></a></li>)}</ul>
        <div className="mt-10 grid gap-8 sm:grid-cols-2">{offices.map((o) => <address key={o.name} className="text-ink-body not-italic"><h3 className="mb-1 font-semibold">{o.name}</h3>{o.address}</address>)}</div>
      </Section>
      <Section id="message" title="Send a message" className="bg-muted"><div className="rounded-3xl bg-background p-5 sm:p-10"><ContactForm fieldClassName="rounded-2xl" buttonClassName="rounded-full" /></div></Section>
      <Section id="faq" title="Cloud questions"><FaqAccordion items={cloudFaqs} /></Section>
      <Section id="domain-faq" title="Domain questions" className="pt-0! lg:pt-0!"><FaqAccordion items={domainFaqs} /></Section>
    </>
  );
}
