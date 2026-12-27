import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FloatingImage } from "@/components/shared/floating-image";
import { Lockup } from "@/components/shared/lockup";
import type { ImageName } from "@/lib/data/images";
import { cn } from "@/lib/utils";
import { versionHref, versionNumber, type Version } from "@/lib/version";

export const metadata: Metadata = {
  title: "Choose a version · ADN Cloud",
  description: "Preview the three ADN Cloud website designs. Each one is a complete seven-page site.",
};

const options: { version: Version; name: string; body: string; image: ImageName; dark?: boolean; wide?: boolean }[] = [
  { version: "v1", name: "Light, product-led", body: "Prices in Taka up front, with a plan slider and an interactive CPU diagram.", image: "hero-rack" },
  { version: "v2", name: "Dark console", body: "Configure a server in the hero and watch the monthly price change.", image: "vps-chip", dark: true },
  { version: "v3", name: "Immersive 3D", body: "Scroll through a server rack, the network around it and its security layers.", image: "hero-globe", dark: true, wide: true },
];

export default function Chooser() {
  return (
    <main className="container-site flex min-h-screen flex-col justify-center py-12">
      <Lockup />
      <h1 className="text-h1 mt-8 text-balance">Choose a version</h1>
      <p className="mt-3 max-w-prose text-ink-body">All three have the same seven pages, plans and prices. Only the design changes.</p>
      <ul className="mt-10 grid gap-6 md:grid-cols-3">
        {options.map((o) => (
          <li key={o.version} className={cn("group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-background text-foreground transition-shadow duration-200 focus-within:shadow-raised hover:shadow-raised", o.dark && "dark")}>
            <div className="flex h-64 items-center justify-center overflow-hidden lg:h-80">
              <FloatingImage name={o.image} hero={o.version === "v1"} glow={!o.dark} parallax={16} sizes={o.wide ? "560px" : "(min-width: 1024px) 280px, 230px"} className={o.wide ? "globe-mask w-[480px] shrink-0 -translate-x-[20%] lg:w-[560px]" : "w-[230px] lg:w-[280px]"} />
            </div>
            <div className="flex flex-1 flex-col p-6 pt-2 lg:p-8 lg:pt-2">
              <h2 className="font-heading text-2xl font-semibold">{o.name}</h2>
              <p className="mt-2 mb-6 text-foreground/80">{o.body}</p>
              {/* The link covers the whole card. */}
              <Link href={versionHref(o.version)} className="mt-auto flex min-h-11 items-center gap-2 font-semibold text-primary after:absolute after:inset-0 after:rounded-3xl">
                Open Version {versionNumber(o.version)} <ArrowRight aria-hidden className="size-5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-sm text-muted-foreground">Looking for the previous one-page design? <Link href="/original" className="font-semibold text-primary underline underline-offset-4">Open the original</Link></p>
    </main>
  );
}
