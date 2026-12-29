import Link from "next/link";
import { AddonsTable } from "@/components/shared/addons-table";
import { cta } from "@/components/shared/cta";
import { ProductPlans } from "@/components/shared/plan-sections";
import { PlanChassisFlat } from "@/components/shared/plan-chassis";
import { PlanSlider } from "@/components/shared/plan-slider";
import { StorageSlider } from "@/components/shared/storage-slider";
import { Section, sheet } from "@/components/v6/kit";
import { LaptopHero } from "@/components/v6/laptop-hero";
import { pageMeta } from "@/lib/data/nav";
import { SSL_PRICE } from "@/lib/data/ssl";
import { versionHref } from "@/lib/version";

export const metadata = pageMeta("v6", "pricing");

export default function Pricing() {
  return (
    <>
      <LaptopHero screen="pricing" still="laptop-open-front-light" title="Every price, in Taka." lead="22 plans with no set-up fee. Hosting is billed yearly and servers monthly."><a href="#plans" className={cta("solid", "rounded-xl")}>See all plans</a></LaptopHero>
      <Section id="plans" title="All 22 plans"><ProductPlans /></Section>
      <Section id="size" title="Not sure? Slide to a size" mint><div className={sheet}><PlanSlider scene={<PlanChassisFlat theme="light" className="mx-auto mb-8 max-w-[440px]" />} /></div></Section>
      <Section id="addons" title="Paid add-ons"><div className="mb-12"><StorageSlider /></div><AddonsTable /></Section>
      <Section id="ssl" title="SSL certificates" lead={`Sectigo and DigiCert certificates. ${SSL_PRICE}.`} mint><Link href={versionHref("v6", "/ssl")} className={cta("solid", "rounded-xl")}>Compare certificates</Link></Section>
    </>
  );
}
