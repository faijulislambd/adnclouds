import { FaqAccordion } from "@/components/shared/accordion";
import { ContactForm } from "@/components/shared/contact-form";
import { Console, PageIntro, Section } from "@/components/v2/kit";
import { contact, offices } from "@/lib/data/contact";
import { cloudFaqs, domainFaqs } from "@/lib/data/faq";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v2", "support");
const channels = [["Hotline", contact.hotline], ["Mobile", contact.mobile], ["Email", contact.email]] as const;

export default function Support() {
  return (
    <>
      <PageIntro title="Talk to a real person" lead="Our support team is one call or email away.">
        <ul className="grid gap-px overflow-hidden rounded-lg border border-border bg-border text-left md:grid-cols-3">
          {channels.map(([name, c]) => <li key={name} className="bg-card"><a href={c.href} className="block p-6 hover:bg-accent hover:text-accent-foreground focus-visible:outline-offset-[-3px]"><span className="block text-sm text-muted-foreground">{name}</span><span className="mt-1 block font-mono text-lg font-bold break-words text-foreground lg:text-xl">{c.label}</span></a></li>)}
        </ul>
      </PageIntro>
      <Section id="message" title="Write to us">
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <Console title="New message"><div className="p-5 sm:p-8"><ContactForm fieldClassName="rounded-md" buttonClassName="rounded-md" /></div></Console>
          <div className="grid gap-6">{offices.map((o) => <address key={o.name} className="rounded-lg border border-border bg-card p-6 not-italic"><h3 className="font-semibold">{o.name}</h3><p className="mt-2 text-muted-foreground">{o.address}</p></address>)}</div>
        </div>
      </Section>
      <Section id="faq" title="Frequently asked questions">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16"><div><h3 className="text-h3 mb-5">Cloud</h3><FaqAccordion items={cloudFaqs} /></div><div><h3 className="text-h3 mb-5">Domains</h3><FaqAccordion items={domainFaqs} /></div></div>
      </Section>
    </>
  );
}
