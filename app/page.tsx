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
  description: "Preview the six ADN Cloud website designs. Each one is a complete seven-page site.",
};

const options: { version: Version; name: string; body: string; image: ImageName; dark?: boolean; mint?: boolean; wide?: boolean; photo?: boolean }[] = [
  { version: "v1", name: "Light, product-led", body: "Prices in Taka up front, with a plan slider and an interactive CPU diagram.", image: "hero-rack" },
  { version: "v2", name: "Dark console", body: "Configure a server in the hero and watch the monthly price change.", image: "vps-chip", dark: true },
  { version: "v3", name: "Immersive 3D", body: "Turn a real-time server rack, then scroll through the network around it.", image: "hero-globe", dark: true, wide: true },
  { version: "v4", name: "Control room", body: "Set a plan and get a live receipt, with quick search, plan comparison and a light or dark theme.", image: "hosting" },
  { version: "v5", name: "Build your cloud in 5 chapters", body: "A scroll story that starts with your domain name and ends on a launch board of everything you chose.", image: "domains", mint: true },
  { version: "v6", name: "Daylight laptop", body: "Scroll to open a laptop you can use: search a name, size a plan and order, all on its screen.", image: "laptop-open-angle-light", photo: true },
];

export default function Chooser() {
  return (
    <main className="container-site flex min-h-screen flex-col justify-center py-12">
      <Lockup />
      <h1 className="text-h1 mt-8 text-balance">Choose a version</h1>
      <p className="mt-3 max-w-prose text-ink-body">All six have the same seven pages, plans and prices. Only the design changes.</p>
      <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {options.map((o) => (
          <li key={o.version} className={cn("group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-background text-foreground transition-shadow duration-200 focus-within:shadow-raised hover:shadow-raised", o.dark && "dark", o.mint && "bg-accent")}>
            <div className="flex h-64 items-center justify-center overflow-hidden lg:h-80">
              <FloatingImage name={o.image} hero={o.version === "v1"} glow={!o.dark && !o.mint && !o.photo} parallax={16} sizes={o.wide || o.photo ? "560px" : "(min-width: 1024px) 280px, 230px"} className={o.photo ? "still-mask w-[440px] shrink-0" : o.wide ? "globe-mask w-[480px] shrink-0 -translate-x-[20%] lg:w-[560px]" : "w-[230px] lg:w-[280px]"} />
            </div>
            <div className="flex flex-1 flex-col p-6 pt-2 lg:p-8 lg:pt-2">
              <h2 className="font-heading text-2xl font-semibold">{o.name}</h2>
              <p className="mt-2 mb-6 text-foreground/80">{o.body}</p>
              {/* The link covers the whole card. */}
              <Link href={versionHref(o.version)} className={cn("mt-auto flex min-h-11 items-center gap-2 font-semibold after:absolute after:inset-0 after:rounded-3xl", o.mint ? "text-accent-foreground" : "text-primary")}>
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
