import { Price } from "@/components/shared/price";
import { PageIntro, Section } from "@/components/v2/kit";
import { SslTable } from "@/components/v2/ssl-table";
import { pageMeta } from "@/lib/data/nav";
import { sslHighlights, whySsl } from "@/lib/data/ssl";

export const metadata = pageMeta("v2", "ssl");

export default function Ssl() {
  return (
    <>
      <PageIntro title="Encrypt every connection" lead="SSL certificates confirm who you are and protect what your visitors send." />
      <Section id="certificates" title="Choose a certificate" lead={<>SSL is also a yearly add-on for Dedicated VPS at <Price value="৳4,640" className="text-foreground" /> /Year.</>}><SslTable /></Section>
      <Section id="included" title="With every certificate">
        <ul className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">{sslHighlights.map((h) => <li key={h} className="flex min-h-28 items-end bg-card p-5 font-heading font-medium text-foreground">{h}</li>)}</ul>
      </Section>
      <Section id="why" title="What SSL does for your site">
        <dl>{whySsl.map((w) => <div key={w.title} className="grid gap-1 border-t border-border py-6 lg:grid-cols-2 lg:gap-16"><dt className="font-heading text-xl font-semibold text-foreground">{w.title}</dt><dd className="text-muted-foreground">{w.body}</dd></div>)}</dl>
      </Section>
    </>
  );
}
