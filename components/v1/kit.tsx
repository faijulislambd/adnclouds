import { cn } from "@/lib/utils";

export function Section({ id, title, lead, muted, children, className }: { id: string; title: string; lead?: React.ReactNode; muted?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <section aria-labelledby={id} className={cn("section-pad", muted && "bg-muted", className)}>
      <div className="container-site">
        <div className="max-w-2xl">
          <h2 id={id} className="text-h2 text-balance">{title}</h2>
          {lead && <p className="text-body-lg mt-3 text-ink-body">{lead}</p>}
        </div>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

/** Inner-page opening: title on the grid, with an optional panel beside it. */
export function PageIntro({ title, lead, actions, aside }: { title: string; lead: string; actions?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="bg-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className={cn("container-site relative grid items-center gap-10 pt-32 pb-14 lg:pt-40 lg:pb-20", aside && "lg:grid-cols-2 lg:gap-16")}>
        <div className="max-w-2xl">
          <h1 className="text-h1 text-balance">{title}</h1>
          <p className="text-body-lg mt-5 text-ink-body">{lead}</p>
          {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
        </div>
        {aside}
      </div>
    </section>
  );
}
