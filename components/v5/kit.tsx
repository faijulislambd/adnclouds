import { FloatingImage } from "@/components/shared/floating-image";
import type { ImageName } from "@/lib/data/images";
import { cn } from "@/lib/utils";

const wrap = "mx-auto w-full max-w-[1320px] px-5 lg:px-10";

/** Editorial opening: an oversized title on a mint field, with the picture breaking out of its bottom edge. */
export function Opening({ title, lead, image, scene, children }: { title: string; lead: string; image?: ImageName; /** Interactive picture instead of `image`. */ scene?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className={cn("bg-accent", image && "lg:mb-10")}>
      <div className={cn(wrap, "relative py-12 lg:py-20", image && "lg:min-h-[480px]", scene && "lg:min-h-[600px]")}>
        <h1 className={cn("font-heading text-[44px] leading-[0.98] font-bold tracking-[-0.035em] text-balance text-accent-foreground sm:text-7xl lg:text-[104px]", image && "lg:max-w-[78%]", scene && "lg:max-w-[56%]")}>{title}</h1>
        <div className={cn("mt-8 lg:mt-12", (image || scene) && "lg:max-w-[54%]")}>
          <p className="max-w-xl text-xl leading-8 text-accent-foreground">{lead}</p>
          {children && <div className="mt-8">{children}</div>}
        </div>
        {scene && <div className="mt-8 lg:absolute lg:top-1/2 lg:right-10 lg:mt-0 lg:w-[min(40vw,540px)] lg:-translate-y-1/2">{scene}</div>}
        {image && <FloatingImage name={image} hero parallax={24} sizes="(min-width: 1024px) 460px, 240px" className="mx-auto mt-8 w-[240px] lg:absolute lg:right-10 lg:-bottom-10 lg:mt-0 lg:w-[min(36vw,460px)]" />}
      </div>
    </section>
  );
}

/** Magazine layout: heading in its own column, content beside it. `wide` puts the heading on top for cards and tables. */
export function Section({ id, title, lead, wide, children, className }: { id: string; title: string; lead?: React.ReactNode; wide?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <section aria-labelledby={id} className={cn("scroll-mt-16 py-14 lg:py-24", className)}>
      <div className={cn(wrap, "grid gap-x-16 gap-y-8 [&>*]:min-w-0", wide ? "lg:gap-y-12" : "lg:grid-cols-[1fr_2.1fr]")}>
        <div>
          <h2 id={id} className={cn("font-heading text-[32px] leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl", !wide && "lg:text-[44px]")}>{title}</h2>
          {lead && <p className="text-body-lg mt-4 max-w-2xl text-ink-body">{lead}</p>}
        </div>
        <div>{children}</div>
      </div>
    </section>
  );
}
