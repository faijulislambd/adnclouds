import { Check } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { FloatingImage } from "@/components/shared/floating-image";
import { Price } from "@/components/shared/price";
import { TalkToUs } from "@/components/v1/blocks";
import { PageIntro, Section } from "@/components/v1/kit";
import { SslBrands } from "@/components/v1/ssl-brands";
import { pageMeta } from "@/lib/data/nav";
import { sslHighlights, whySsl } from "@/lib/data/ssl";

export const metadata = pageMeta("v1", "ssl");

export default function Ssl() {
  return (
    <>
      <PageIntro
        title="Show visitors your site is safe"
        lead="SSL certificates confirm your website's identity and encrypt the connection to every visitor."
        actions={<a href="#certificates" className={cta("solid", "rounded-full")}>Compare certificates</a>}
        image="ssl-shield"
      />
      <Section id="certificates" muted title="Two brands, four certificates each" className="scroll-mt-16" lead={<>SSL is also a yearly add-on for Dedicated VPS at <Price value="৳4,640" className="text-foreground" /> /Year.</>}><SslBrands /></Section>
      <Section id="included" title="What comes with your certificate">
        <div className="grid items-center gap-12 lg:grid-cols-2">
        <ul>{sslHighlights.map((h) => <li key={h} className="flex min-h-14 items-center gap-3 border-b border-border text-lg"><Check aria-hidden className="size-5 shrink-0 text-primary" /> {h}</li>)}</ul>
          <FloatingImage name="security-layers" glow sizes="(min-width: 1024px) 540px, 90vw" className="mx-auto w-full max-w-[540px]" />
        </div>
      </Section>
      <Section id="why" muted title="Why your site needs SSL">
        <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-2">{whySsl.map((w) => <div key={w.title} className="border-t-2 border-primary pt-4"><dt className="font-heading text-xl font-semibold">{w.title}</dt><dd className="mt-2 text-ink-body">{w.body}</dd></div>)}</dl>
      </Section>
      <div className="pt-16 lg:pt-24"><TalkToUs title="Get a price for your certificate" body="Tell us your domain and the certificate you want." /></div>
    </>
  );
}
