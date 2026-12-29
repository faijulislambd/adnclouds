import Link from "next/link";
import { Phone } from "lucide-react";
import { FaqAccordion } from "@/components/shared/accordion";
import { cta } from "@/components/shared/cta";
import { DomainSearch } from "@/components/shared/domain-search";
import { FloatingImage } from "@/components/shared/floating-image";
import { reasonIcons } from "@/components/shared/icons";
import { Cores } from "@/components/v4/cores";
import { Section, wrap } from "@/components/v4/kit";
import { SliderWithCompare } from "@/components/v4/plans";
import { Rack } from "@/components/v4/rack";
import { PlanStudio } from "@/components/v4/studio";
import { contact } from "@/lib/data/contact";
import { cloudFaqs } from "@/lib/data/faq";
import { reasons, securityLayers } from "@/lib/data/features";
import { pageMeta } from "@/lib/data/nav";
import { cn } from "@/lib/utils";
import { versionHref } from "@/lib/version";

export const metadata = pageMeta("v4", "");

export default function Home() {
  return (
    <>
      <section data-scroll-section="Overview" className={cn(wrap, "grid items-start gap-8 pt-8 pb-12 lg:pt-10 min-[1400px]:grid-cols-[minmax(0,1fr)_minmax(0,1.95fr)] min-[1400px]:gap-10 min-[1400px]:pb-16")}>
        <div className="min-[1400px]:sticky min-[1400px]:top-26">
          <h1 className="font-heading text-[40px] leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl">Set your size. Get the receipt.</h1>
          <p className="text-body-lg mt-5 max-w-xl text-ink-body">Slide through every ADN Cloud plan. The receipt shows exactly what you get and what it costs, in Taka.</p>
          <DomainSearch version="v4" shortcut className="mt-8 max-w-2xl" />
        </div>
        <div><h2 className="sr-only">Plan studio</h2><PlanStudio /></div>
      </section>

      <Section id="rack" marker="Rack" title="Everything runs from one rack" lead="Hosting, servers, names and certificates from ADN DigiNet." className="border-t border-border bg-card dark:bg-muted"><Rack /></Section>
      <Section id="cpu" marker="Processor" title="Who else uses your processor?"><Cores /></Section>
      <Section id="size" marker="Plans" title="See the full plan card" lead="The same slider, with everything the plan includes. Add up to three plans to compare them side by side."><SliderWithCompare /></Section>
      <Section id="security" marker="Security" title="Three layers between you and trouble" className="border-t border-border bg-card dark:bg-muted">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.3fr]">
          <FloatingImage name="security-layers" glow sizes="(min-width: 1024px) 440px, 90vw" className="mx-auto w-full max-w-[440px]" />
          <dl>{securityLayers.map((l) => <div key={l.id} className="grid gap-x-6 gap-y-1 border-t border-border py-5 last:border-b sm:grid-cols-[6rem_1fr]"><dt className="font-heading text-xl font-semibold text-primary">{l.name}</dt><dd><span className="block text-ink-body">{l.body}</span><span className="mt-1 block font-medium text-foreground">{l.items.join(", ")}</span></dd></div>)}</dl>
        </div>
      </Section>
      <Section id="why" marker="Care" title="What ADN Cloud takes care of">
        <ul className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
          {reasons.map((r) => { const Icon = reasonIcons[r.id]; return <li key={r.id} className="flex gap-4 bg-card p-5"><Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" /><div><h3 className="font-semibold">{r.title}</h3><p className="mt-1 text-[15px] text-ink-body">{r.body}</p></div></li>; })}
        </ul>
      </Section>
      <Section id="faq" marker="FAQ" title="Common questions" className="pt-0! lg:pt-0!">
        <FaqAccordion items={cloudFaqs} />
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <p className="mr-auto text-lg text-ink-body">Still deciding? A person in Bangladesh can size it with you.</p>
          <a href={contact.hotline.href} className={cta("solid", "rounded-md")}><Phone aria-hidden /> {contact.hotline.label}</a>
          <Link href={versionHref("v4", "/support")} className={cta("outline", "rounded-md")}>Contact support</Link>
        </div>
      </Section>
    </>
  );
}
