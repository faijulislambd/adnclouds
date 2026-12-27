import { Check } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { Price } from "@/components/shared/price";
import { Band, Section } from "@/components/v3/kit";
import { SslBrands } from "@/components/v3/ssl-brands";
import { pageMeta } from "@/lib/data/nav";
import { sslHighlights, whySsl } from "@/lib/data/ssl";

export const metadata = pageMeta("ssl");

export default function Ssl() {
  return (
    <>
      <Band accent="lock" title="Lock every connection." lead="SSL certificates confirm your website's identity and encrypt what visitors send you."><a href="#certificates" className={cta("solid", "rounded-none")}>See certificates</a></Band>
      <Section id="certificates" title="Choose your certificate." className="scroll-mt-10" lead={<>SSL is also a yearly add-on for Dedicated VPS at <Price value="৳4,640" className="text-foreground" /> /Year.</>}><SslBrands /></Section>
      <Section id="included" title="Included as standard." className="bg-muted">
        <ul className="grid gap-x-12 border-t-2 border-foreground sm:grid-cols-2">{sslHighlights.map((h) => <li key={h} className="flex min-h-16 items-center gap-4 border-b border-border font-heading text-lg font-medium"><Check aria-hidden className="size-5 shrink-0 text-primary" /> {h}</li>)}</ul>
      </Section>
      <Section id="why" title="What visitors notice."><dl className="grid gap-10 md:grid-cols-2">{whySsl.map((w) => <div key={w.title} className="border-t-2 border-foreground pt-5"><dt className="font-heading text-2xl font-semibold">{w.title}</dt><dd className="mt-2 text-ink-body">{w.body}</dd></div>)}</dl></Section>
    </>
  );
}
