import { Check } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { FloatingImage } from "@/components/shared/floating-image";
import { Price } from "@/components/shared/price";
import { PageIntro, Section } from "@/components/v4/kit";
import { SslPanels } from "@/components/v4/ssl-table";
import { ShieldScene } from "@/components/shared/three/scene";
import { pageMeta } from "@/lib/data/nav";
import { sslHighlights, whySsl } from "@/lib/data/ssl";

export const metadata = pageMeta("v4", "ssl");

export default function Ssl() {
  return (
    <>
      <PageIntro title="Switch on the padlock" lead="An SSL certificate confirms your website's identity and encrypts what visitors send you." scene={<ShieldScene hero className="h-[240px] lg:h-[330px]" />}><a href="#certificates" className={cta("solid", "rounded-md")}>Compare certificates</a></PageIntro>
      <Section id="certificates" title="Two brands, side by side" lead={<>SSL is also a yearly add-on for Dedicated VPS at <Price value="৳4,640" className="text-foreground" /> /Year.</>}><SslPanels /></Section>
      <Section id="included" title="With every certificate" className="border-t border-border bg-card dark:bg-muted">
        <div className="grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
          <ul className="grid gap-x-10 sm:grid-cols-2">{sslHighlights.map((h) => <li key={h} className="flex min-h-14 items-center gap-3 border-t border-border font-medium text-foreground"><Check aria-hidden className="size-5 shrink-0 text-primary" /> {h}</li>)}</ul>
          <FloatingImage name="security-layers" glow sizes="(min-width: 1024px) 400px, 90vw" className="mx-auto w-full max-w-[400px]" />
        </div>
      </Section>
      <Section id="why" title="What changes with SSL"><dl className="grid gap-x-10 gap-y-6 md:grid-cols-2">{whySsl.map((w) => <div key={w.title} className="border-t border-border pt-5"><dt className="font-heading text-lg font-semibold">{w.title}</dt><dd className="mt-1 text-ink-body">{w.body}</dd></div>)}</dl></Section>
    </>
  );
}
