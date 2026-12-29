import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { cta } from "@/components/shared/cta";
import { DomainSearch } from "@/components/shared/domain-search";
import { Price } from "@/components/shared/price";
import { contact, links } from "@/lib/data/contact";
import { securityLayers } from "@/lib/data/features";
import { hostingPlans, sharedPlans } from "@/lib/data/plans";
import { cn } from "@/lib/utils";
import { versionHref } from "@/lib/version";
import { Still } from "./wash";

/* Words shared by the laptop story and the page without 3D, so both always say the same. */

export const display = "font-heading font-semibold tracking-[-0.045em] text-balance text-teal-900";
const across = cn(display, "text-center text-[clamp(48px,min(6.8vw,12.5svh),124px)] leading-[0.98] text-nowrap");
const beside = cn(display, "max-w-[27vw] text-[clamp(48px,min(5.4vw,12svh),104px)] leading-[0.95] text-wrap");

export const copy = [
  { id: "name", title: "Start with your name.", place: "top-[96px]", type: across },
  { id: "website", title: "A home for your website.", place: "top-[16svh]", type: beside },
  { id: "power", title: "Power on demand.", place: "top-[16svh] left-[calc(min(67.2vw,(100svh-100px)*1.265)+40px)]! right-28! px-0!", type: cn(beside, "text-[clamp(44px,min(4.7vw,12svh),92px)] leading-[0.95]") },
  { id: "security", title: "Protected by default.", place: "top-[96px]", type: across },
  { id: "launch", title: "Ready to power your business?", place: "top-[96px]", type: cn(across, "text-[clamp(44px,min(5.6vw,12svh),108px)] leading-[0.98]") },
] as const;
export type CopyId = (typeof copy)[number]["id"];

const from = (price: string, period: string) => <span className="whitespace-nowrap">from <Price value={price} brand className="text-foreground" /> /{period}</span>;

export const lead: Record<CopyId, React.ReactNode> = {
  name: "Type a domain name and check that it is valid. It stays with you for the rest of the page.",
  website: <>cPanel hosting {from(hostingPlans[0].price, hostingPlans[0].period)}</>,
  power: <>Cloud VPS {from(sharedPlans[0].price, sharedPlans[0].period)}. Shared or dedicated CPU, with no set-up fee.</>,
  security: securityLayers.map((l) => l.items.join(", ")).join(", ") + ".",
  launch: "Everything you picked, ready to order in the ADN portal.",
};

const side: Record<CopyId, string> = {
  name: "",
  website: "bottom-[14svh] left-6 w-[230px] xl:left-10",
  power: "right-32 bottom-[14svh] w-[230px]",
  security: "", // listed on the laptop itself
  launch: "",
};

export function LaunchActions({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <a href={links.order} className={cta("solid", "rounded-xl")}>Get Started</a>
      <Link href={versionHref("v6", "/support")} className={cta("outline", "rounded-xl")}>Contact Sales</Link>
      <a href={contact.hotline.href} className="inline-flex min-h-11 items-center font-mono text-lg font-bold text-foreground underline-offset-4 hover:underline">{contact.hotline.label}</a>
    </div>
  );
}

/** The small text beside the laptop. */
export function Side({ id }: { id: CopyId }) {
  if (id === "launch") return <LaunchActions className="absolute right-32 bottom-[14svh] w-[180px] flex-col items-stretch! text-center [&>a]:w-full [&>a]:justify-center" />;
  if (!side[id]) return null;
  return <p className={cn("absolute text-lg leading-8 text-ink-body", side[id])}>{lead[id]}</p>;
}

/** Height the hero search adds under the subline in the 3D story. poses.ts keeps the closed laptop below it. */
export const INTRO_SEARCH = 176;

export function IntroText({ search, hint = true, className }: { search?: boolean; hint?: boolean; className?: string }) {
  return (
    <div data-headline={0} data-live={search || undefined} className={cn("px-5 pt-[104px] text-center sm:pt-[96px]", className)}>
      <h1 className={cn(display, search ? "text-[clamp(44px,min(8.4vw,12.5svh),140px)]" : "text-[clamp(44px,min(10vw,15.5svh),160px)]", "leading-[0.96] max-sm:text-[15vw]")}>Your business, <br />in the cloud.</h1>
      <p className="mx-auto mt-5 max-w-md text-base leading-7 text-ink-body">Hosting, servers, domains and SSL from ADN DigiNet, priced in Taka.</p>
      {search && <div style={{ minHeight: INTRO_SEARCH }} className="pointer-events-auto mx-auto mt-6 max-w-[760px]"><DomainSearch version="v6" shortcut center label="Find your domain" className="[&_form>label]:sr-only" /></div>}
      {hint && <p aria-hidden className="mt-3 inline-flex items-center gap-2 text-[15px] font-medium text-teal-900"><ArrowDown className="size-4" /> Scroll to start</p>}
    </div>
  );
}

/** Closed laptop in the first view. The 3D scene fades in over the same spot. */
export function HeroStill({ className }: { className?: string }) {
  return <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 bottom-0 flex justify-center", className)}><Still name="laptop-closed-light" hero sizes="(min-width: 1100px) 900px, 100vw" className="w-[min(100vw,88svh)] max-w-none translate-y-[7svh] max-sm:w-[128vw] max-sm:translate-y-0" /></div>;
}
