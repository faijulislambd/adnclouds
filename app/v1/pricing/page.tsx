import Link from "next/link";
import { AddonsTable } from "@/components/shared/addons-table";
import { cta } from "@/components/shared/cta";
import { PlanGrid } from "@/components/shared/pricing-card";
import { PlanSlider } from "@/components/shared/plan-slider";
import { StorageSlider } from "@/components/shared/storage-slider";
import { TalkToUs } from "@/components/v1/blocks";
import { PageIntro, Section } from "@/components/v1/kit";
import { pageMeta } from "@/lib/data/nav";
import { products, type Product } from "@/lib/data/plans";
import { SSL_PRICE } from "@/lib/data/ssl";
import { versionHref } from "@/lib/version";

export const metadata = pageMeta("v1", "pricing");
const keys = Object.keys(products) as Product[];

export default function Pricing() {
  return (
    <>
      <PageIntro title="Every plan, every price" lead="All prices are in Bangladeshi Taka. There are no set-up fees." actions={<>{keys.map((k) => <a key={k} href={`#${k}`} className={cta("outline", "rounded-full")}>{products[k].short}</a>)}<a href="#addons" className={cta("outline", "rounded-full")}>Add-ons</a></>} />
      <Section id="size" muted title="Find your size" lead="Slide through every plan, then compare them all below."><PlanSlider /></Section>
      {keys.map((k) => (
        <Section key={k} id={k} muted title={products[k].name} lead={products[k].blurb} className="scroll-mt-16 not-first-of-type:pt-0!"><PlanGrid plans={products[k].plans} /></Section>
      ))}
      <Section id="addons" title="Paid add-ons" className="scroll-mt-16"><div className="mb-10"><StorageSlider /></div><AddonsTable /></Section>
      <Section id="ssl" muted title="SSL certificates" lead={`Sectigo and DigiCert certificates. ${SSL_PRICE}.`}><Link href={versionHref("v1", "/ssl")} className={cta("solid", "rounded-full")}>Compare certificates</Link></Section>
      <div className="pt-16 lg:pt-24"><TalkToUs /></div>
    </>
  );
}
