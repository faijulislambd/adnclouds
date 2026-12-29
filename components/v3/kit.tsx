import { cn } from "@/lib/utils";
import { FloatingImage } from "@/components/shared/floating-image";
import type { ImageName } from "@/lib/data/images";
import { ChipScene, GlobeScene, LiveServerScene, ShieldScene } from "@/components/shared/three/scene";

const accents = {
  storage: <LiveServerScene product="hosting" poster="hosting" hero className="h-[300px] lg:h-[460px]" />,
  cores: <ChipScene hero className="h-[280px] lg:h-[380px]" />,
  tlds: <GlobeScene hero className="h-[300px] lg:h-[460px]" />,
  lock: <ShieldScene hero className="h-[300px] lg:h-[420px]" />,
};

/** Dark opening band. Pages with a 3D accent pass `accent`; Pricing and Support stay flat. */
export function Band({ title, lead, accent, image, children }: { title: string; lead: string; accent?: keyof typeof accents; image?: ImageName; children?: React.ReactNode }) {
  return (
    <section className="dark overflow-hidden bg-background text-foreground scheme-dark">
      <div className={cn("container-site grid items-center gap-x-12 gap-y-6 pt-28 pb-14 lg:pt-36 lg:pb-24", (accent || image) && "lg:grid-cols-[1.15fr_1fr] lg:pt-28 lg:pb-14")}>
        <div>
          <h1 className="max-w-3xl font-heading text-[40px] leading-[1.08] font-bold tracking-tight text-balance sm:text-6xl">{title}</h1>
          <p className="text-body-lg mt-6 max-w-xl text-foreground/80">{lead}</p>
          {children && <div className="mt-8">{children}</div>}
        </div>
        {accent && accents[accent]}
        {image && <FloatingImage name={image} hero sizes="(min-width: 1024px) 460px, 280px" className="mx-auto w-[280px] lg:w-[460px]" />}
      </div>
    </section>
  );
}

/** A page section. `marker` is its short name on the scrollbar (the title when not given). */
export function Section({ id, title, lead, children, className, marker }: { id: string; title: string; lead?: React.ReactNode; children: React.ReactNode; className?: string; marker?: string }) {
  return (
    <section aria-labelledby={id} data-scroll-section={marker ?? title.replace(/[.?]$/, "")} className={cn("py-16 lg:py-28", className)}>
      <div className="container-site">
        <h2 id={id} className="max-w-4xl font-heading text-[32px] leading-[1.12] font-bold tracking-tight text-balance sm:text-5xl">{title}</h2>
        {lead && <p className="text-body-lg mt-4 max-w-2xl text-ink-body">{lead}</p>}
        <div className="mt-10 lg:mt-14">{children}</div>
      </div>
    </section>
  );
}
