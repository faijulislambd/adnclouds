import { ArrowRight, Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { DomainSearch } from "@/components/shared/domain-search";
import { HeroVisual } from "@/components/site/hero-visual";
import { NodeGrid } from "@/components/site/primitives";
import { cn } from "@/lib/utils";

const proof = ["Zero Set-up Fees", "99.9% Uptime Guarantee by SLA", "Expert Support Team"];

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative">
      <div className="hero-dark relative overflow-hidden pt-28 pb-40 lg:pt-36 lg:pb-48">
        <NodeGrid />
        <div className="container-site relative grid items-center gap-10 lg:grid-cols-12">
          <div className="hero-in lg:col-span-6">
            <p className="text-eyebrow flex items-center gap-2 text-brand-green">
              <span aria-hidden="true" className="size-2 rounded-full bg-brand-green" />
              Reliable, Secure, and Scalable
            </p>
            <h1 id="hero-title" className="text-display mt-5 text-balance text-white">
              Reliable Cloud Infrastructure for Your Business
            </h1>
            <p className="text-body-lg mt-6 max-w-xl text-white/78">
              Fast, secure and scalable hosting built to power websites, applications and growing businesses.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#pricing" className={cn(buttonVariants({ variant: "brand", size: "lg" }), "w-full sm:w-auto")}>
                Get Started <ArrowRight aria-hidden data-icon="inline-end" />
              </a>
              <a href="#pricing" className={cn(buttonVariants({ variant: "outline-dark", size: "lg" }), "w-full sm:w-auto")}>
                Explore Plans
              </a>
            </div>
            <ul className="mt-8 flex flex-col gap-x-6 gap-y-2 text-sm text-white/80 sm:flex-row sm:flex-wrap">
              {proof.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <Check aria-hidden className="size-4 text-brand-green" /> {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-6">
            <HeroVisual className="mx-auto aspect-square w-full max-w-[300px] sm:max-w-[420px] lg:max-w-[520px]" />
          </div>
        </div>
      </div>

      {/* Domain checker panel overlaps the next section */}
      <div className="container-site relative z-10 -mt-28 lg:-mt-32">
        <div className="rounded-[20px] border border-border bg-white p-5 shadow-raised sm:p-8 lg:rounded-3xl">
          <div id="domain-search"><DomainSearch version="v1" /></div>
        </div>
      </div>
    </section>
  );
}
