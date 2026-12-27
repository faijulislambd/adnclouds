import Link from "next/link";
import { AddonsTable } from "@/components/shared/addons-table";
import { cta } from "@/components/shared/cta";
import { ProductPlans } from "@/components/shared/plan-sections";
import { PlanSlider } from "@/components/shared/plan-slider";
import { StorageSlider } from "@/components/shared/storage-slider";
import { Opening, Section } from "@/components/v5/kit";
import { pageMeta } from "@/lib/data/nav";
import { SSL_PRICE } from "@/lib/data/ssl";
import { versionHref } from "@/lib/version";

export const metadata = pageMeta("v5", "pricing");

export default function Pricing() {
  return (
    <>
      <Opening title="Every price, in Taka" lead="22 plans with no set-up fee. Hosting is billed yearly and servers monthly." />
      <Section id="size" title="Slide to a plan" wide><PlanSlider /></Section>
      <Section id="plans" title="See them all" wide className="bg-muted"><ProductPlans /></Section>
      <Section id="addons" title="Paid add-ons" wide><div className="mb-12"><StorageSlider /></div><AddonsTable /></Section>
      <Section id="ssl" title="SSL certificates" className="bg-muted"><p className="text-body-lg text-ink-body">Sectigo and DigiCert certificates. {SSL_PRICE}.</p><Link href={versionHref("v5", "/ssl")} className={cta("solid", "mt-6 rounded-full px-7")}>Compare certificates</Link></Section>
    </>
  );
}
