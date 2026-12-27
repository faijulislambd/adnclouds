import { Mail, Phone, Smartphone } from "lucide-react";
import { FaqAccordion } from "@/components/shared/accordion";
import { ContactForm } from "@/components/shared/contact-form";
import { PageIntro, Panel, Section } from "@/components/v4/kit";
import { contact, offices } from "@/lib/data/contact";
import { cloudFaqs, domainFaqs } from "@/lib/data/faq";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v4", "support");
const channels = [{ name: "Hotline", icon: Phone, ...contact.hotline }, { name: "Mobile", icon: Smartphone, ...contact.mobile }, { name: "Email", icon: Mail, ...contact.email }];

export default function Support() {
  return (
    <>
      <PageIntro title="A person at the other end" lead="Call, email or visit our support team in Bangladesh." image="support-headset">
        <ul>{channels.map((c) => <li key={c.name}><a href={c.href} className="flex min-h-14 items-center gap-4 border-t border-border hover:text-primary"><c.icon aria-hidden className="size-5 text-primary" /><span className="w-20 text-ink-body">{c.name}</span><span className="min-w-0 font-heading text-lg font-semibold break-words">{c.label}</span></a></li>)}</ul>
      </PageIntro>
      <Section id="message" title="Send a message">
        <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
          <div className="rounded-xl border border-border bg-card p-5 sm:p-8"><ContactForm fieldClassName="rounded-md" buttonClassName="rounded-md" /></div>
          <div className="grid content-start gap-5">{offices.map((o) => <Panel key={o.name} title={o.name}><address className="p-5 text-ink-body not-italic">{o.address}</address></Panel>)}</div>
        </div>
      </Section>
      <Section id="faq" title="Answers" className="border-t border-border bg-card dark:bg-muted">
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">{[{ title: "Cloud", items: cloudFaqs }, { title: "Domains", items: domainFaqs }].map((g) => <div key={g.title}><h3 className="text-h3 mb-4">{g.title}</h3><FaqAccordion items={g.items} /></div>)}</div>
      </Section>
    </>
  );
}
