import Link from "next/link";
import { ArrowRight, Cpu, Globe, HardDrive, LockKeyhole, Server } from "lucide-react";
import { Price } from "@/components/shared/price";
import { dedicatedPlans, hostingPlans, sharedPlans } from "@/lib/data/plans";
import { SSL_PRICE } from "@/lib/data/ssl";
import { versionHref } from "@/lib/version";

const units = [
  { name: "Web Hosting", body: "Ten plans, 2 GB to 320 GB of SSD storage", href: versionHref("v4", "/hosting"), plan: hostingPlans[0], icon: HardDrive },
  { name: "Cloud VPS – Shared", body: "Your own server, CPU shared with others", href: versionHref("v4", "/vps"), plan: sharedPlans[0], icon: Server },
  { name: "Cloud VPS – Dedicated", body: "CPU cores reserved only for you", href: versionHref("v4", "/vps"), plan: dedicatedPlans[0], icon: Cpu },
  { name: "Domains", body: "Register, transfer and renew", href: versionHref("v4", "/domains"), note: "Prices on the portal", icon: Globe },
  { name: "SSL", body: "Sectigo and DigiCert certificates", href: versionHref("v4", "/ssl"), note: SSL_PRICE, icon: LockKeyhole },
];

/** Every product as a unit in one server rack. */
export function Rack() {
  return (
    <ul className="rounded-xl border-2 border-teal-800 bg-teal-900 p-2 sm:p-3 dark:border-border">
      {units.map((u) => (
        <li key={u.name} className="mt-2 first:mt-0">
          <Link href={u.href} className="group grid min-h-20 grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 rounded-md bg-card px-4 py-3 transition-transform duration-200 hover:translate-x-1.5 focus-visible:translate-x-1.5 sm:gap-x-6 sm:px-6 motion-reduce:hover:translate-x-0">
            <span aria-hidden className="flex items-center gap-3 sm:gap-5">
              <span className="grid gap-1.5">{[0, 1].map((i) => <span key={i} className="size-2 rounded-full bg-field-border/50 transition-colors group-hover:bg-brand-green group-focus-visible:bg-brand-green" />)}</span>
              <u.icon className="size-6 text-primary" strokeWidth={1.75} />
            </span>
            <span className="min-w-0"><span className="block font-heading text-lg leading-6 font-semibold text-foreground sm:text-xl">{u.name}</span><span className="block text-[15px] leading-6 text-ink-body">{u.body}</span></span>
            <span className="flex items-center gap-5 text-sm text-ink-body max-sm:col-start-2">{u.plan ? <span>from <Price value={u.plan.price} brand className="text-lg text-foreground" /> /{u.plan.period}</span> : u.note}<ArrowRight aria-hidden className="size-5 text-primary max-sm:hidden" /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
