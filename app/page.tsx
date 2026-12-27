import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Lockup } from "@/components/shared/lockup";

export const metadata: Metadata = {
  title: "ADN Cloud: choose a design version",
  description: "Preview the three ADN Cloud website designs. Each one is a complete seven-page site.",
};

const options = [
  { href: "/v1", name: "Light, product-led", body: "Prices in Taka up front, with a plan slider and an interactive CPU diagram." },
  { href: "/v2", name: "Dark console", body: "Configure a server in the hero and watch the monthly price change." },
  { href: "/v3", name: "Immersive 3D", body: "Scroll through a server rack, the network around it and its security layers." },
];

export default function Chooser() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col justify-center px-5 py-16">
      <Lockup />
      <h1 className="text-h1 mt-8 text-balance">Choose a design version</h1>
      <p className="mt-3 max-w-prose text-ink-body">All three have the same seven pages, plans and prices. Only the design changes.</p>
      <ol className="mt-10 border-t border-border">
        {options.map((o, i) => (
          <li key={o.href} className="border-b border-border">
            <Link href={o.href} className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-6 hover:bg-muted">
              <span className="font-mono text-2xl font-bold text-primary">{i + 1}</span>
              <span>
                <span className="block font-heading text-xl font-semibold text-foreground">{o.name}</span>
                <span className="mt-1 block text-ink-body">{o.body}</span>
              </span>
              <ArrowRight aria-hidden className="mr-2 size-5 text-primary transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-muted-foreground">Looking for the previous one-page design? <Link href="/original" className="font-semibold text-primary underline underline-offset-4">Open the original</Link></p>
    </main>
  );
}
