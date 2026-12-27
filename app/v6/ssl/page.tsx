import Link from "next/link";
import { Check } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { Price } from "@/components/shared/price";
import { Section, sheet } from "@/components/v6/kit";
import { LaptopHero } from "@/components/v6/laptop-hero";
import { pageMeta } from "@/lib/data/nav";
import { SSL_PRICE, sslBrands, sslHighlights, whySsl } from "@/lib/data/ssl";
import { versionHref } from "@/lib/version";

export const metadata = pageMeta("v6", "ssl");

export default function Ssl() {
  return (
    <>
      <LaptopHero screen="ssl" still="laptop-open-angle-light" title="Show visitors it is safe." lead="An SSL certificate confirms your website's identity and encrypts what visitors send you."><a href="#certificates" className={cta("solid", "rounded-xl")}>See the certificates</a></LaptopHero>
      <Section id="certificates" title="Sectigo and DigiCert">
        <div className="grid gap-6 lg:grid-cols-2">
          {sslBrands.map((b) => (
            <div key={b.id} className={sheet}>
              <h3 className="font-heading text-3xl font-semibold tracking-tight">{b.name}</h3>
              <p className="mt-2 text-ink-body lg:min-h-20">{b.body}</p>
              <ul className="mt-6 border-t border-border">
                {b.types.map((t) => (
                  <li key={t.name} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-border py-5">
                    <div className="min-w-0 basis-60 grow"><h4 className="font-semibold text-foreground">{t.name}</h4><p className="mt-1 text-[15px] text-ink-body">{t.body}</p><p className="mt-1 text-[15px] font-medium text-foreground">{SSL_PRICE}</p></div>
                    <Link href={versionHref("v6", "/support")} className={cta("outline", "rounded-xl")}>Contact Sales<span className="sr-only"> about {b.name} {t.name}</span></Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-8 text-ink-body">SSL is also a yearly add-on for Dedicated VPS at <Price value="৳4,640" className="text-foreground" /> /Year.</p>
      </Section>
      <Section id="included" title="With every certificate" mint>
        <ul className="grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">{sslHighlights.map((h) => <li key={h} className="flex min-h-14 items-center gap-3 border-b border-border font-medium text-foreground"><Check aria-hidden className="size-5 shrink-0 text-primary" /> {h}</li>)}</ul>
      </Section>
      <Section id="why" title="Why it matters"><dl className="grid gap-x-12 gap-y-9 md:grid-cols-2">{whySsl.map((w) => <div key={w.title}><dt className="text-h3">{w.title}</dt><dd className="mt-2 text-ink-body">{w.body}</dd></div>)}</dl></Section>
    </>
  );
}
