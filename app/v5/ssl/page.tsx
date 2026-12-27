import Link from "next/link";
import { Check } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { FloatingImage } from "@/components/shared/floating-image";
import { Price } from "@/components/shared/price";
import { Opening, Section } from "@/components/v5/kit";
import { ShieldScene } from "@/components/shared/three/scene";
import { pageMeta } from "@/lib/data/nav";
import { SSL_PRICE, sslBrands, sslHighlights, whySsl } from "@/lib/data/ssl";
import { versionHref } from "@/lib/version";

export const metadata = pageMeta("v5", "ssl");

export default function Ssl() {
  return (
    <>
      <Opening title="Keep it between you two" lead="An SSL certificate confirms your website's identity and encrypts what visitors send you." scene={<ShieldScene hero className="h-[260px] lg:h-[420px]" />}><a href="#sectigo" className={cta("solid", "rounded-full px-7")}>See the certificates</a></Opening>
      {sslBrands.map((b, i) => (
        <Section key={b.id} id={b.id} title={b.name} lead={b.body} className={i ? "pt-0! lg:pt-0!" : undefined}>
          <ul className="border-t-2 border-foreground">
            {b.types.map((t) => (
              <li key={t.name} className="grid items-center gap-x-8 gap-y-3 border-b border-border py-6 md:grid-cols-[1fr_auto_auto]">
                <div><h3 className="text-h3">{t.name}</h3><p className="mt-1 text-ink-body">{t.body}</p></div>
                <span className="font-medium text-foreground">{SSL_PRICE}</span>
                <Link href={versionHref("v5", "/support")} className={cta("outline", "rounded-full")}>Contact Sales<span className="sr-only"> about {b.name} {t.name}</span></Link>
              </li>
            ))}
          </ul>
          {i === 1 && <p className="mt-6 text-ink-body">SSL is also a yearly add-on for Dedicated VPS at <Price value="৳4,640" className="text-foreground" /> /Year.</p>}
        </Section>
      ))}
      <Section id="included" title="With every certificate" className="bg-muted">
        <div className="grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
          <ul>{sslHighlights.map((h) => <li key={h} className="flex min-h-13 items-center gap-3 border-b border-border font-medium text-foreground"><Check aria-hidden className="size-5 shrink-0 text-primary" /> {h}</li>)}</ul>
          <FloatingImage name="security-layers" glow sizes="(min-width: 768px) 400px, 90vw" className="mx-auto w-full max-w-[400px]" />
        </div>
      </Section>
      <Section id="why" title="Why it matters"><dl className="grid gap-x-12 gap-y-8 md:grid-cols-2">{whySsl.map((w) => <div key={w.title}><dt className="text-h3">{w.title}</dt><dd className="mt-2 text-ink-body">{w.body}</dd></div>)}</dl></Section>
    </>
  );
}
