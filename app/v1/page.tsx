import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { DomainSearch } from "@/components/shared/domain-search";
import { FloatingImage } from "@/components/shared/floating-image";
import { PlanSlider } from "@/components/shared/plan-slider";
import { Price } from "@/components/shared/price";
import { Reasons, SecurityLayers, TalkToUs } from "@/components/v1/blocks";
import { CommandPanel } from "@/components/v1/command-panel";
import { CoreToggle } from "@/components/v1/core-toggle";
import { Section } from "@/components/v1/kit";
import { ProductTiles } from "@/components/v1/product-tiles";
import { TwoPaneFaq } from "@/components/v1/two-pane-faq";
import { cloudFaqs } from "@/lib/data/faq";
import { pageMeta } from "@/lib/data/nav";
import { dedicatedPlans, hostingPlans, sharedPlans } from "@/lib/data/plans";
import { versionHref } from "@/lib/version";

export const metadata = pageMeta("v1", "");

const starting = [
  { name: "Web Hosting", plan: hostingPlans[0], href: versionHref("v1", "/hosting") },
  { name: "Shared VPS", plan: sharedPlans[0], href: versionHref("v1", "/vps") },
  { name: "Dedicated VPS", plan: dedicatedPlans[0], href: versionHref("v1", "/vps") },
];

export default function Home() {
  return (
    <>
      <section className="relative">
        <div aria-hidden className="bg-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black_40%,transparent)]" />
        <div className="container-site relative pt-30 pb-6 lg:pt-40">
          <div className="grid items-center gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
            <div>
              <h1 className="font-heading text-[42px] leading-[1.08] font-bold tracking-tight text-balance sm:text-6xl lg:text-7xl">Reliable cloud, priced in Taka.</h1>
              <p className="text-body-lg mt-6 max-w-xl text-ink-body">Hosting, virtual servers, domains and SSL from ADN DigiNet. Every plan price is published, and set-up is free.</p>
              <DomainSearch version="v1" shortcut className="mt-8 max-w-2xl" />
            </div>
            <FloatingImage name="hero-rack" hero glow sizes="(min-width: 1024px) 420px, 280px" className="mx-auto w-[280px] lg:-my-6 lg:w-[420px]" />
          </div>
          <h2 className="sr-only">Starting prices</h2>
          <ul className="mt-8 grid border-t-2 border-foreground sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-8">
            {starting.map((s) => (
              <li key={s.name} className="border-b border-border">
                <Link href={s.href} className="flex min-h-14 items-center justify-between gap-4 py-2 hover:text-primary sm:max-lg:pr-6 lg:min-h-20 lg:flex-col lg:items-start lg:justify-center lg:gap-1">
                  <span className="font-medium">{s.name} <span className="text-muted-foreground">from</span></span>
                  <span className="text-muted-foreground"><Price value={s.plan.price} className="text-xl text-foreground lg:text-2xl" /> /{s.plan.period}</span>
                </Link>
              </li>
            ))}
            <li className="flex min-h-14 items-center justify-between gap-4 border-b border-border py-2 lg:flex-col lg:items-start lg:justify-center lg:gap-1"><span className="font-medium">Set-up fee</span><Price value="৳0" className="text-xl text-primary lg:text-2xl" /></li>
          </ul>
          <div className="mt-10 lg:mt-14"><CommandPanel /></div>
        </div>
      </section>

      <Section id="products" title="Everything your site runs on"><ProductTiles /></Section>
      <Section id="size" muted title="Slide to the size you need" lead="Each stop is a real plan with its real price.">
        <PlanSlider />
        <Link href={versionHref("v1", "/pricing")} className={cta("text", "mt-6")}>See every plan on one page <ArrowRight aria-hidden /></Link>
      </Section>
      <Section id="cpu" title="Shared or dedicated CPU?" lead="Both give you your own virtual server. The difference is who else uses the processor."><CoreToggle /></Section>
      <Section id="why" title="Why businesses choose ADN Cloud" className="pt-0! lg:pt-0!">
        <Reasons />
      </Section>
      <Section id="security" muted title="Protected layer by layer" lead="Protection starts at the edge of the network and reaches all the way to your data."><SecurityLayers /></Section>
      <Section id="faq" title="Questions, answered"><TwoPaneFaq items={cloudFaqs} /></Section>
      <TalkToUs />
    </>
  );
}
