import { SiteHeader } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import {
  CloudHosting,
  Domains,
  Features,
  HowItWorks,
  Security,
  Ssl,
  TrustStrip,
  VpsCompare,
  WhyAdn,
} from "@/components/site/sections";
import { Pricing } from "@/components/site/pricing";
import { AddOns } from "@/components/site/addons";
import { Faq } from "@/components/site/faq";
import { FinalCta, SiteFooter } from "@/components/site/footer";

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-white px-4 py-2 font-semibold text-teal-900 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        <Hero />
        <TrustStrip />
        <CloudHosting />
        <Pricing />
        <VpsCompare />
        <Features />
        <WhyAdn />
        <AddOns />
        <Domains />
        <Ssl />
        <Security />
        <HowItWorks />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
