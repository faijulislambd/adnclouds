import { FloatingImage } from "@/components/shared/floating-image";
import type { ImageName } from "@/lib/data/images";
import { cn } from "@/lib/utils";

export const wrap = "mx-auto w-full max-w-[1240px] px-5 md:px-8";

/** A page section. `marker` is its short name on the scrollbar (the title when not given). */
export function Section({ id, title, lead, children, className, marker }: { id: string; title: string; lead?: React.ReactNode; children: React.ReactNode; className?: string; marker?: string }) {
  return (
    <section aria-labelledby={id} data-scroll-section={marker ?? title.replace(/[.?]$/, "")} className={cn("scroll-mt-16 py-12 lg:py-16", className)}>
      <div className={wrap}>
        <h2 id={id} className="text-h2 text-balance">{title}</h2>
        {lead && <p className="mt-2 max-w-2xl text-lg text-ink-body">{lead}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

export function PageIntro({ title, lead, image, scene, children }: { title: string; lead: string; image?: ImageName; /** Interactive picture instead of `image`. */ scene?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="border-b border-border bg-card">
      <div className={cn(wrap, "grid items-center gap-8 py-10 lg:py-14", image && "md:grid-cols-[1.4fr_1fr]", scene && "lg:grid-cols-[1.15fr_1fr]")}>
        <div className="max-w-2xl">
          <h1 className="text-h1 text-balance">{title}</h1>
          <p className="text-body-lg mt-4 text-ink-body">{lead}</p>
          {children && <div className="mt-7">{children}</div>}
        </div>
        {scene}
        {image && <FloatingImage name={image} hero glow sizes="(min-width: 768px) 340px, 220px" className="mx-auto w-[220px] md:-my-4 md:w-[340px]" />}
      </div>
    </section>
  );
}

/** A plain instrument panel: heading strip on top, content below. */
export function Panel({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl border border-border bg-card", className)}>
      <h3 className="border-b border-border px-5 py-3.5 text-lg font-semibold">{title}</h3>
      {children}
    </div>
  );
}
