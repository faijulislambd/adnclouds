import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FaqAccordion } from "@/components/shared/accordion";
import { cta } from "@/components/shared/cta";
import { DomainSearch } from "@/components/shared/domain-search";
import { Price } from "@/components/shared/price";
import { Floats } from "@/components/v3/floats";
import { Section } from "@/components/v3/kit";
import { PlanSlider } from "@/components/shared/plan-slider";
import { LiveServerScene } from "@/components/shared/three/scene";
import { ChapterImage, JourneyStage } from "@/components/v3/scenes";
import { cloudFaqs } from "@/lib/data/faq";
import { securityLayers } from "@/lib/data/features";
import { pageMeta } from "@/lib/data/nav";
import { dedicatedPlans, hostingPlans, sharedPlans } from "@/lib/data/plans";
import { SSL_PRICE } from "@/lib/data/ssl";
import { versionHref } from "@/lib/version";

export const metadata = pageMeta("v3", "");

const products = [
  { name: "Web Hosting", href: versionHref("v3", "/hosting"), body: "2 GB to 320 GB of SSD storage", plan: hostingPlans[0] },
  { name: "Shared VPS", href: versionHref("v3", "/vps"), body: "Your own server, with shared CPU", plan: sharedPlans[0] },
  { name: "Dedicated VPS", href: versionHref("v3", "/vps"), body: "CPU cores reserved for you", plan: dedicatedPlans[0] },
  { name: "Domains", href: versionHref("v3", "/domains"), body: "Register, transfer and renew", note: "Prices on the portal" },
  { name: "SSL", href: versionHref("v3", "/ssl"), body: "Sectigo and DigiCert certificates", note: SSL_PRICE },
];

/* Picture above the text on small screens, beside it on wide ones. */
const chapter = "container-site relative grid min-h-svh grid-cols-[minmax(0,1fr)] content-end gap-6 pt-20 pb-20 lg:grid-cols-[1.25fr_1fr] lg:content-center lg:items-center lg:gap-10 lg:py-20 lg:[&>:first-child]:order-last";
const heading = "max-w-2xl font-heading leading-[1.05] font-bold tracking-tight text-balance text-foreground";

export default function Home() {
  return (
    <>
      <div className="dark bg-background text-foreground scheme-dark">
        <JourneyStage>
          <div className="absolute inset-x-0 top-0 h-svh">
            <Floats items={[
              { name: "float-cloud", className: "top-[13%] left-[43%] w-[92px]", parallax: 40 },
              { name: "float-ring", className: "right-[3%] bottom-[20%] w-[64px]", parallax: 20 },
              { name: "float-cube", className: "bottom-[7%] left-[46%] w-[58px]", parallax: 32 },
              { name: "float-sphere", className: "top-[17%] left-[6%] w-[46px]", parallax: 12 },
            ]} />
          </div>
          <section aria-labelledby="hero" data-scroll-section="Start" className={chapter}>
            <ChapterImage name="hero-rack" poster hero className="lg:scale-125" />
            <div>
              <h1 id="hero" className={`${heading} text-[42px] sm:text-6xl lg:text-7xl`}>See what your business runs on.</h1>
              <p className="text-body-lg mt-6 max-w-lg text-foreground/85">Cloud hosting, virtual servers, domains and SSL from ADN DigiNet, with every plan priced in Taka.</p>
              {/* A solid panel in front of the rack, so the search reads clearly over the scene. */}
              <div className="mt-8 max-w-2xl border border-border bg-background/90 p-5 shadow-raised backdrop-blur-md sm:p-6">
                <DomainSearch version="v3" shortcut dark />
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={versionHref("v3", "/pricing")} className={cta("solid", "rounded-none")}>See plans and prices</Link>
                <Link href={versionHref("v3", "/vps")} className={cta("outline", "rounded-none")}>Explore Cloud VPS</Link>
              </div>
            </div>
          </section>
          <section aria-labelledby="network" data-scroll-section="Network" className={chapter}>
            <ChapterImage name="hero-globe" poster className="globe-mask w-[58svh] max-w-none -translate-x-[20%] lg:w-[150%] lg:max-w-none lg:-translate-x-[20%]" />
            <div>
              <h2 id="network" className={`${heading} text-4xl sm:text-6xl`}>Built to stay online.</h2>
              <p className="text-body-lg mt-6 max-w-lg text-foreground/85">Strategically located data centers keep your site within reach of your customers, with Cloudflare CDN in front.</p>
              <p className="mt-8 flex items-baseline gap-4"><span className="font-mono text-5xl font-bold text-primary sm:text-6xl">99.9%</span> <span className="max-w-40 text-foreground/85">uptime guarantee by SLA</span></p>
            </div>
          </section>
          <section aria-labelledby="security" data-scroll-section="Security" className={chapter}>
            <ChapterImage name="security-layers" className="w-[40svh]" />
            <div>
              <h2 id="security" className={`${heading} text-4xl sm:text-6xl`}>Protected layer by layer.</h2>
              <dl className="mt-8 max-w-lg">
                {securityLayers.map((l) => <div key={l.id} className="grid grid-cols-[5.5rem_1fr] gap-4 border-t border-border py-4"><dt className="font-heading text-lg font-semibold text-primary">{l.name}</dt><dd className="text-foreground/85">{l.items.join(", ")}</dd></div>)}
              </dl>
            </div>
          </section>
        </JourneyStage>
      </div>

      <Section id="products" marker="Products" title="Start with what you need.">
        <ul className="border-t-2 border-foreground">
          {products.map((p) => (
            <li key={p.name} className="border-b border-border">
              <Link href={p.href} className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-6 lg:grid-cols-[1.1fr_1fr_auto_2rem] lg:py-8">
                <h3 className="font-heading text-2xl font-semibold transition-colors group-hover:text-primary sm:text-4xl">{p.name}</h3>
                <span className="order-3 col-span-2 text-ink-body lg:order-none lg:col-span-1">{p.body}</span>
                <span className="text-right text-sm text-muted-foreground">{p.plan ? <>from <Price value={p.plan.price} className="text-xl text-foreground sm:text-2xl" /> /{p.plan.period}</> : p.note}</span>
                <ArrowRight aria-hidden className="hidden size-6 text-primary transition-transform duration-200 group-hover:translate-x-1 lg:block" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <Section id="size" marker="Size" title="Find your size." className="bg-muted">
        <PlanSlider scene={<LiveServerScene poster="float-server" imageClassName="w-[180px] lg:w-[240px]" className="mb-6 h-[160px] md:h-[240px]" />} />
        <Link href={versionHref("v3", "/pricing")} className={cta("text", "mt-10")}>See all 22 plans <ArrowRight aria-hidden /></Link>
      </Section>
      <Section id="domain" marker="Domain" title="Now give it a name."><DomainSearch version="v3" compact className="max-w-4xl" /></Section>
      <Section id="faq" marker="FAQ" title="Before you ask." className="pt-0! lg:pt-0!"><FaqAccordion items={cloudFaqs} className="border-t-2 border-foreground" questionClassName="text-lg sm:text-2xl py-5" /></Section>
    </>
  );
}
