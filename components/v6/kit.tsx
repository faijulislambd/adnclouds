import { cn } from "@/lib/utils";

/** Normal section of an inner page: white, or soft mint with `mint`. */
export function Section({ id, title, lead, mint, children, className }: { id: string; title: string; lead?: React.ReactNode; mint?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <section aria-labelledby={id} className={cn("scroll-mt-18 py-14 lg:py-24", mint ? "bg-muted" : "bg-background", className)}>
      <div className="mx-auto w-full max-w-[1360px] px-5 md:px-8">
        <h2 id={id} className="max-w-4xl scroll-mt-24 font-heading text-4xl leading-[1.04] font-semibold tracking-[-0.035em] text-balance text-teal-900 sm:text-6xl">{title}</h2>
        {lead && <p className="mt-4 max-w-2xl text-base leading-7 text-ink-body">{lead}</p>}
        <div className="mt-8 lg:mt-12">{children}</div>
      </div>
    </section>
  );
}

/** White sheet with a soft teal shadow, for working controls. */
export const sheet = "rounded-3xl border border-border bg-background p-5 shadow-raised sm:p-8 lg:p-10";
