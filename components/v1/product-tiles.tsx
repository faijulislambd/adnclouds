import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FloatingImage } from "@/components/shared/floating-image";
import { Reveal } from "@/components/site/reveal";
import { defaultTlds } from "@/lib/data/features";
import { hostingPlans } from "@/lib/data/plans";
import { cn } from "@/lib/utils";
import { versionHref } from "@/lib/version";

const tile = "group flex h-full flex-col rounded-3xl p-6 transition-transform duration-200 ease-out hover:-translate-y-1 motion-reduce:hover:translate-y-0 sm:p-8";

function Head({ title, body, dark }: { title: string; body: string; dark?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h3 className={cn("text-h3", dark && "text-primary-foreground")}>{title}</h3>
        <p className={cn("mt-1.5 max-w-sm", dark ? "text-primary-foreground" : "text-foreground/80")}>{body}</p>
      </div>
      <ArrowUpRight aria-hidden className="size-6 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </div>
  );
}

export function ProductTiles() {
  return (
    <div className="grid gap-4 lg:grid-cols-6">
      <Reveal className="lg:col-span-4">
        <Link href={versionHref("v1", "/hosting")} className={cn(tile, "bg-accent text-accent-foreground")}>
          <Head title="Web Hosting" body="Ten plans on SSD storage. Start with 2 GB and move up to 320 GB as your site grows." />
          {/* Real storage steps, drawn on a log scale so the small plans stay visible. */}
          <div aria-hidden className="mt-10 flex h-36 items-end gap-2">
            {hostingPlans.map((p) => (
              <span key={p.id} className="flex flex-1 flex-col items-center justify-end gap-2 self-stretch">
                <span className="w-full rounded-t-lg bg-primary" style={{ height: `${12 + Math.log2(p.specs[0].amount) * 9}%` }} />
                <span className="font-mono text-xs font-medium">{p.specs[0].amount}</span>
              </span>
            ))}
          </div>
        </Link>
      </Reveal>
      <Reveal className="lg:col-span-2" delay={0.05}>
        <Link href={versionHref("v1", "/vps")} className={cn(tile, "bg-primary text-primary-foreground")}>
          <Head dark title="Cloud VPS" body="Your own virtual server, with shared CPU or cores reserved for you." />
          <FloatingImage name="vps-chip" parallax={16} sizes="240px" className="mx-auto mt-auto -mb-4 w-[220px]" />
        </Link>
      </Reveal>
      <Reveal className="lg:col-span-3" delay={0.05}>
        <Link href={versionHref("v1", "/domains")} className={cn(tile, "border border-border bg-card text-foreground")}>
          <Head title="Domains" body="Register, transfer and renew, with local support in Bangladesh." />
          <div aria-hidden className="mt-6 flex items-center justify-between gap-4">
            <p className="grid gap-1 font-heading text-2xl font-semibold text-primary">{defaultTlds.map((t) => <span key={t}>{t}</span>)}</p>
            <FloatingImage name="domains" glow parallax={16} sizes="250px" className="w-[180px] sm:w-[250px]" />
          </div>
        </Link>
      </Reveal>
      <Reveal className="lg:col-span-3" delay={0.1}>
        <Link href={versionHref("v1", "/ssl")} className={cn(tile, "border border-border bg-card text-foreground")}>
          <Head title="SSL Certificates" body="Sectigo and DigiCert certificates, installed and configured for free." />
          <FloatingImage name="ssl-shield" glow parallax={16} sizes="220px" className="mx-auto mt-6 w-[200px]" />
        </Link>
      </Reveal>
    </div>
  );
}
