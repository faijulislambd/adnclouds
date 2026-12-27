import { Check, LockKeyhole } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { Price } from "@/components/shared/price";
import { TalkToUs } from "@/components/v1/blocks";
import { PageIntro, Section } from "@/components/v1/kit";
import { SslBrands } from "@/components/v1/ssl-brands";
import { pageMeta } from "@/lib/data/nav";
import { sslHighlights, whySsl } from "@/lib/data/ssl";

export const metadata = pageMeta("ssl");

export default function Ssl() {
  return (
    <>
      <PageIntro
        title="Show visitors your site is safe"
        lead="SSL certificates confirm your website's identity and encrypt the connection to every visitor."
        actions={<a href="#certificates" className={cta("solid", "rounded-full")}>Compare certificates</a>}
        aside={
          <div aria-hidden className="rounded-3xl border border-border bg-card shadow-raised">
            <p className="m-4 flex items-center gap-3 rounded-full bg-muted px-5 py-3"><LockKeyhole className="size-5 shrink-0 text-primary" /> <span className="truncate">https://yourbusiness.com</span></p>
            <div className="flex flex-col items-center border-t border-border px-6 py-12"><span className="flex size-24 items-center justify-center rounded-full bg-primary text-primary-foreground"><LockKeyhole className="size-10" /></span><p className="mt-5 font-heading text-xl font-semibold">Connection is secure</p></div>
          </div>
        }
      />
      <Section id="certificates" muted title="Two brands, four certificates each" className="scroll-mt-16" lead={<>SSL is also a yearly add-on for Dedicated VPS at <Price value="৳4,640" className="text-foreground" /> /Year.</>}><SslBrands /></Section>
      <Section id="included" title="What comes with your certificate">
        <ul className="grid gap-x-12 sm:grid-cols-2">{sslHighlights.map((h) => <li key={h} className="flex min-h-14 items-center gap-3 border-b border-border text-lg"><Check aria-hidden className="size-5 shrink-0 text-primary" /> {h}</li>)}</ul>
      </Section>
      <Section id="why" muted title="Why your site needs SSL">
        <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">{whySsl.map((w) => <div key={w.title} className="border-t-2 border-primary pt-4"><dt className="font-heading text-xl font-semibold">{w.title}</dt><dd className="mt-2 text-ink-body">{w.body}</dd></div>)}</dl>
      </Section>
      <div className="pt-16 lg:pt-24"><TalkToUs title="Get a price for your certificate" body="Tell us your domain and the certificate you want." /></div>
    </>
  );
}
