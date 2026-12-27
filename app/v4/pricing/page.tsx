import Link from "next/link";
import { AddonsTable } from "@/components/shared/addons-table";
import { cta } from "@/components/shared/cta";
import { StorageSlider } from "@/components/shared/storage-slider";
import { PageIntro, Section } from "@/components/v4/kit";
import { GridWithCompare, SliderWithCompare } from "@/components/v4/plans";
import { pageMeta } from "@/lib/data/nav";
import { productKeys, products } from "@/lib/data/plans";
import { SSL_PRICE } from "@/lib/data/ssl";
import { versionHref } from "@/lib/version";

export const metadata = pageMeta("v4", "pricing");

export default function Pricing() {
  return (
    <>
      <PageIntro title="The full price list" lead="22 plans in Bangladeshi Taka, with no set-up fee. Compare up to three side by side.">
        <div className="flex flex-wrap gap-2">{productKeys.map((k) => <a key={k} href={`#${k}`} className={cta("outline", "rounded-md")}>{products[k].short}</a>)}<a href="#addons" className={cta("outline", "rounded-md")}>Add-ons</a></div>
      </PageIntro>
      <Section id="size" title="Find your size"><SliderWithCompare /></Section>
      {productKeys.map((k) => <Section key={k} id={k} title={products[k].name} lead={products[k].blurb} className="border-t border-border"><GridWithCompare product={k} /></Section>)}
      <Section id="addons" title="Paid add-ons" className="border-t border-border bg-card dark:bg-muted"><div className="mb-10"><StorageSlider /></div><AddonsTable /></Section>
      <Section id="ssl" title="SSL certificates" lead={`Sectigo and DigiCert certificates. ${SSL_PRICE}.`}><Link href={versionHref("v4", "/ssl")} className={cta("solid", "rounded-md")}>Compare certificates</Link></Section>
    </>
  );
}
