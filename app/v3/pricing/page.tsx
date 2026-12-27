import Link from "next/link";
import { AddonsTable } from "@/components/shared/addons-table";
import { cta } from "@/components/shared/cta";
import { PlanSlider } from "@/components/shared/plan-slider";
import { StorageSlider } from "@/components/shared/storage-slider";
import { Band, Section } from "@/components/v3/kit";
import { PlanGrid } from "@/components/shared/pricing-card";
import { pageMeta } from "@/lib/data/nav";
import { products, type Product } from "@/lib/data/plans";
import { SSL_PRICE } from "@/lib/data/ssl";
import { versionHref } from "@/lib/version";

export const metadata = pageMeta("v3", "pricing");
const keys = Object.keys(products) as Product[];

export default function Pricing() {
  return (
    <>
      <Band title="All prices. In Taka. No set-up fee." lead="Compare all 22 plans, then order in the portal.">
        <div className="flex flex-wrap gap-3">{keys.map((k) => <a key={k} href={`#${k}`} className={cta("outline", "rounded-none")}>{products[k].short}</a>)}<a href="#addons" className={cta("outline", "rounded-none")}>Add-ons</a></div>
      </Band>
      <Section id="size" title="Find your size." className="bg-muted"><PlanSlider /></Section>
      {keys.map((k) => <Section key={k} id={k} title={products[k].name} lead={products[k].blurb} className="scroll-mt-10 bg-muted not-first-of-type:pt-0!"><PlanGrid plans={products[k].plans} /></Section>)}
      <Section id="addons" title="Paid add-ons" className="scroll-mt-10"><div className="mb-10"><StorageSlider /></div><AddonsTable /></Section>
      <Section id="ssl" title="SSL certificates" lead={`Sectigo and DigiCert certificates. ${SSL_PRICE}.`}><Link href={versionHref("v3", "/ssl")} className={cta("solid", "rounded-none")}>Compare certificates</Link></Section>
    </>
  );
}
