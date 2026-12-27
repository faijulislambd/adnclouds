import Link from "next/link";
import { AddOnsTable } from "@/components/shared/addons-table";
import { cta } from "@/components/shared/cta";
import { Band, Section } from "@/components/v3/kit";
import { PlanColumns } from "@/components/v3/plan-browser";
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
      {keys.map((k) => <Section key={k} id={k} title={products[k].name} lead={products[k].blurb} className="scroll-mt-10 not-first-of-type:border-t not-first-of-type:border-border"><PlanColumns plans={products[k].plans} /></Section>)}
      <Section id="addons" title="Paid add-ons" className="scroll-mt-10 bg-muted"><AddOnsTable look="line" /></Section>
      <Section id="ssl" title="SSL certificates" lead={`Sectigo and DigiCert certificates. ${SSL_PRICE}.`}><Link href={versionHref("v3", "/ssl")} className={cta("solid", "rounded-none")}>Compare certificates</Link></Section>
    </>
  );
}
