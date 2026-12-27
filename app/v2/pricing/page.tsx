import Link from "next/link";
import { AddonsTable } from "@/components/shared/addons-table";
import { cta } from "@/components/shared/cta";
import { PlanSlider } from "@/components/shared/plan-slider";
import { StorageSlider } from "@/components/shared/storage-slider";
import { PageIntro, Section } from "@/components/v2/kit";
import { PlanRail } from "@/components/v2/plan-rail";
import { pageMeta } from "@/lib/data/nav";
import { products, type Product } from "@/lib/data/plans";
import { SSL_PRICE } from "@/lib/data/ssl";
import { versionHref } from "@/lib/version";

export const metadata = pageMeta("v2", "pricing");
const keys = Object.keys(products) as Product[];

export default function Pricing() {
  return (
    <>
      <PageIntro title="22 plans, all with a price" lead="Everything is in Bangladeshi Taka, with no set-up fee.">
        <div className="flex flex-wrap justify-center gap-2">{keys.map((k) => <a key={k} href={`#${k}`} className={cta("outline", "rounded-md")}>{products[k].short}</a>)}<a href="#addons" className={cta("outline", "rounded-md")}>Add-ons</a></div>
      </PageIntro>
      <Section id="size" title="Find your size" lead="Slide through every plan, or compare them all below."><PlanSlider /></Section>
      {keys.map((k) => <Section key={k} id={k} title={products[k].name} lead={products[k].blurb} className="scroll-mt-16"><PlanRail plans={products[k].plans} label={products[k].name} /></Section>)}
      <Section id="addons" title="Paid add-ons" className="scroll-mt-16"><div className="mb-10"><StorageSlider /></div><AddonsTable /></Section>
      <Section id="ssl" title="SSL certificates" lead={`Sectigo and DigiCert certificates. ${SSL_PRICE}.`}><Link href={versionHref("v2", "/ssl")} className={cta("solid", "rounded-md")}>Compare certificates</Link></Section>
    </>
  );
}
