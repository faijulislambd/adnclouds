import { FaqAccordion } from "@/components/shared/accordion";
import { DomainSearch } from "@/components/shared/domain-search";
import { FloatingImage } from "@/components/shared/floating-image";
import { PlanSlider } from "@/components/shared/plan-slider";
import { Bento } from "@/components/v2/bento";
import { Configurator } from "@/components/v2/configurator";
import { Section } from "@/components/v2/kit";
import { cloudFaqs } from "@/lib/data/faq";
import { pageMeta } from "@/lib/data/nav";

export const metadata = pageMeta("v2", "");

export default function Home() {
  return (
    <>
      <section className="relative">
        <div aria-hidden className="bg-dots absolute inset-0 [mask-image:linear-gradient(to_bottom,black_30%,transparent)]" />
        {/* Sits to the right of the centred text, so it only appears where there is room. */}
        <div aria-hidden className="absolute inset-x-0 top-0 hidden h-[660px] overflow-hidden xl:block">
          <div className="hidden dark:block"><FloatingImage name="hero-globe" hero parallax={40} sizes="900px" className="globe-mask absolute! top-4 left-[calc(50%+40px)] w-[900px]" /></div>
          {/* Light mode: the frosted glass globe, in the space right of the search (which is 768px wide and centred). */}
          <div className="dark:hidden"><FloatingImage name="hero-globe-light" parallax={30} sizes="460px" className="absolute! top-28 left-[calc(50%+408px)] w-[min(460px,calc(50vw-440px))]" /></div>
        </div>
        <div className="container-site relative pt-28 pb-16 text-center lg:pt-36 lg:pb-24">
          <h1 className="text-display mx-auto max-w-4xl tracking-tight text-balance">Build your server. Watch the price.</h1>
          <p className="text-body-lg mx-auto mt-5 max-w-xl text-muted-foreground">Pick the CPU, memory and system you need, and see the exact monthly cost in Taka before you order.</p>
          <DomainSearch version="v2" shortcut className="mx-auto mt-10 max-w-3xl" />
          {/* Narrower screens, light mode: the globe below the search instead. */}
          <div aria-hidden className="mx-auto mt-10 w-[min(70vw,320px)] xl:hidden dark:hidden"><FloatingImage name="hero-globe-light" parallax={20} sizes="(min-width: 640px) 320px, 70vw" /></div>
          <div className="mt-6"><h2 className="sr-only">Configure a Cloud VPS</h2><Configurator /></div>
        </div>
      </section>
      <Section id="platform" title="One platform, one dashboard" lead="Hosting, servers, names and certificates from ADN DigiNet, managed in one place."><Bento /></Section>
      <Section id="pricing" title="Find your size" lead="Every stop is a plan you can order, at its published price in Taka."><PlanSlider /></Section>
      <Section id="faq" title="Common questions"><FaqAccordion items={cloudFaqs} /></Section>
    </>
  );
}
