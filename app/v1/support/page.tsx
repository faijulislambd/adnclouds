import { Mail, MapPin, Phone, Smartphone } from "lucide-react";
import { ContactForm } from "@/components/shared/contact-form";
import { PageIntro, Section } from "@/components/v1/kit";
import { TwoPaneFaq } from "@/components/v1/two-pane-faq";
import { contact, offices } from "@/lib/data/contact";
import { cloudFaqs, domainFaqs } from "@/lib/data/faq";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v1", "support");
const channels = [{ name: "Hotline", icon: Phone, ...contact.hotline }, { name: "Mobile", icon: Smartphone, ...contact.mobile }, { name: "Email", icon: Mail, ...contact.email }];

export default function Support() {
  return (
    <>
      <PageIntro
        title="Talk to someone who knows the servers"
        lead="Call, email or visit. For quick questions, the answers are below."
        image="support-headset"
      />
      <section aria-label="Contact details" className="pb-16 lg:pb-24">
        <ul className="container-site grid gap-4 md:grid-cols-3">
          {channels.map((c) => <li key={c.name}><a href={c.href} className="flex min-h-22 items-center gap-4 rounded-3xl border border-border bg-card px-6 transition-colors hover:border-primary"><c.icon aria-hidden className="size-5 shrink-0 text-primary" /><span className="min-w-0"><span className="block text-sm text-muted-foreground">{c.name}</span><span className="block font-heading text-lg font-semibold break-words">{c.label}</span></span></a></li>)}
        </ul>
      </section>
      <Section id="cloud-faq" muted title="Cloud questions"><TwoPaneFaq items={cloudFaqs} /></Section>
      <Section id="domain-faq" title="Domain questions"><TwoPaneFaq items={domainFaqs} /></Section>
      <Section id="message" muted title="Send us a message">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <div className="rounded-3xl border border-border bg-card p-5 sm:p-8"><ContactForm /></div>
          <div className="grid content-start gap-8">{offices.map((o) => <address key={o.name} className="border-t-2 border-primary pt-4 not-italic"><h3 className="flex items-center gap-2 text-lg font-semibold"><MapPin aria-hidden className="size-5 text-primary" /> {o.name}</h3><p className="mt-2 text-ink-body">{o.address}</p></address>)}</div>
        </div>
      </Section>
    </>
  );
}
