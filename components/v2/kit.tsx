import { cn } from "@/lib/utils";

export function Section({ id, title, lead, children, className }: { id: string; title: string; lead?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section aria-labelledby={id} className={cn("border-t border-border py-16 lg:py-24", className)}>
      <div className="container-site">
        <div className="mb-10 grid gap-3 lg:grid-cols-2 lg:items-end lg:gap-16">
          <h2 id={id} className="text-h2 text-balance">{title}</h2>
          {lead && <p className="max-w-prose text-muted-foreground">{lead}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

export function PageIntro({ title, lead, children }: { title: string; lead: string; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="bg-dots absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
      <div className="container-site relative pt-28 pb-16 text-center lg:pt-36 lg:pb-20">
        <h1 className="text-h1 mx-auto max-w-3xl text-balance">{title}</h1>
        <p className="text-body-lg mx-auto mt-4 max-w-xl text-muted-foreground">{lead}</p>
        {children && <div className="mt-10">{children}</div>}
      </div>
    </section>
  );
}

/** Console window frame. The title is the real function of the window, not decoration. */
export function Console({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-lg border border-border bg-card text-left shadow-raised", className)}>
      <div className="flex h-11 items-center gap-3 border-b border-border bg-muted px-4">
        <span aria-hidden className="flex gap-1.5">{[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-field-border/60" />)}</span>
        <span className="font-mono text-sm text-muted-foreground">{title}</span>
      </div>
      {children}
    </div>
  );
}
