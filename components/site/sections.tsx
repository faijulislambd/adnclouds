import {
  Activity,
  ArrowLeftRight,
  ArrowRight,
  BadgePercent,
  Boxes,
  BrickWall,
  Check,
  CloudCog,
  Database,
  DatabaseBackup,
  FileCode2,
  FolderLock,
  Globe2,
  HandCoins,
  Headset,
  LayoutDashboard,
  Link2Off,
  LockKeyhole,
  Mail,
  Maximize2,
  MousePointerClick,
  Network,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldBan,
  ShieldCheck,
  TrendingUp,
  Zap,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { IconChip, NodeGrid, SectionHeader } from "@/components/site/primitives";
import { PlanLink } from "@/components/site/plan-link";
import { Reveal } from "@/components/site/reveal";
import { dedicatedVpsPlans, sharedVpsPlans } from "@/lib/content/plans";
import { links, popularTlds } from "@/lib/content/site";
import { cn } from "@/lib/utils";

type IconT = React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

/* ───────────────────────── 2. Trust strip ───────────────────────── */

const trust: { icon: IconT; label: string; caption: string }[] = [
  { icon: Activity, label: "99.9% Uptime", caption: "Guarantee by SLA" },
  { icon: ShieldCheck, label: "Secure Infrastructure", caption: "DDoS protection & free SSL" },
  { icon: TrendingUp, label: "Scalable Resources", caption: "Expand storage in minutes" },
  { icon: Headset, label: "Expert Support", caption: "Top-tier expert support team" },
  { icon: Globe2, label: "Global Data Centers", caption: "Strategically located" },
];

export function TrustStrip() {
  return (
    <section aria-label="Why customers trust ADN Cloud" className="pt-12 pb-4 lg:pt-16">
      <div className="container-site">
        <ul className="grid grid-cols-2 overflow-hidden rounded-2xl border border-border lg:grid-cols-5 lg:rounded-none lg:border-0">
          {trust.map((t, i) => (
            <li
              key={t.label}
              className={cn(
                "flex flex-col gap-2 border-border p-4 sm:p-5 lg:flex-row lg:items-center lg:gap-3 lg:border-0 lg:px-5 lg:py-2",
                i % 2 === 0 ? "border-r" : "",
                i < 4 && "border-b lg:border-b-0",
                i === 4 && "col-span-2 border-r-0 lg:col-span-1",
                "lg:border-l lg:first:border-l-0",
              )}
            >
              <t.icon aria-hidden className="size-6 shrink-0 stroke-[1.75] text-brand-green-strong" />
              <span>
                <span className="text-label block text-teal-900">{t.label}</span>
                <span className="block text-[13px] text-muted-foreground">{t.caption}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── 3. Cloud hosting intro ───────────────────────── */

const hostingPoints: { icon: IconT; title: string; body: string }[] = [
  {
    icon: Zap,
    title: "Fast & Strong",
    body: "A global platform with 99.9% uptime keeps your site fast and reliable for modern e-commerce and online customers.",
  },
  {
    icon: TrendingUp,
    title: "Scalable Resources",
    body: "Flexible resources that scale with demand. Storage expansion takes minutes with zero data loss.",
  },
  {
    icon: ShieldCheck,
    title: "Ensures Top Security",
    body: "SSL certificates, DDoS protection, spam filtering, IP deny, hotlink & directory protection and free daily backups.",
  },
  {
    icon: LayoutDashboard,
    title: "Easily Manageable",
    body: "No technical knowledge needed — CloudEasy and a user-friendly cPanel let you manage everything from one dashboard.",
  },
];

export function CloudHosting() {
  return (
    <section id="cloud-hosting" aria-labelledby="ch-title" className="section-pad scroll-mt-16">
      <div className="container-site grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <SectionHeader
            id="ch-title"
            eyebrow="Cloud Hosting Solutions"
            title="Hosting That Grows With Your Business"
            lead="Unlock the power of fast, secure, and scalable cloud hosting. Enjoy high performance, flexible resources, and seamless scalability — with expert support, your website runs smoothly no matter the demand."
          />
          <PlanLink tab="web" variant="link" className="mt-6 px-0">
            See hosting plans
          </PlanLink>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7 lg:gap-5">
          {hostingPoints.map((p, i) => (
            <Reveal as="li" key={p.title} delay={i * 0.04}>
              <div className="flex h-full gap-4 rounded-2xl border border-border bg-white p-5 sm:flex-col sm:p-7">
                <IconChip icon={p.icon} />
                <div>
                  <h3 className="text-h3">{p.title}</h3>
                  <p className="mt-2 text-ink-body">{p.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── 5. Shared vs Dedicated ───────────────────────── */

function SharedDiagram() {
  return (
    <svg viewBox="0 0 320 140" className="w-full" role="img" aria-label="Diagram: several virtual servers share one pool of CPU">
      <rect x="1" y="1" width="318" height="138" rx="14" fill="#f2f9f6" stroke="#e7e7e7" />
      <text x="16" y="24" fontSize="11" fill="#5b6b7a" fontFamily="var(--font-inter)">One physical host</text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${16 + i * 74} 36)`}>
          <rect width="66" height="44" rx="8" fill={i === 1 ? "#007e40" : "#fff"} stroke={i === 1 ? "#007e40" : "#cbe7d9"} />
          <text x="33" y="27" textAnchor="middle" fontSize="11" fontWeight="600" fill={i === 1 ? "#fff" : "#003940"} fontFamily="var(--font-poppins)">
            {i === 1 ? "You" : "VPS"}
          </text>
        </g>
      ))}
      <rect x="16" y="96" width="288" height="24" rx="8" fill="#cbe7d9" />
      <rect x="16" y="96" width="288" height="24" rx="8" fill="url(#share-stripes)" />
      <defs>
        <pattern id="share-stripes" width="72" height="24" patternUnits="userSpaceOnUse">
          <rect width="1.5" height="24" x="71" fill="#fff" />
        </pattern>
      </defs>
      <text x="160" y="112" textAnchor="middle" fontSize="11" fontWeight="600" fill="#003940" fontFamily="var(--font-poppins)">Shared CPU pool</text>
    </svg>
  );
}

function DedicatedDiagram() {
  return (
    <svg viewBox="0 0 320 140" className="w-full" role="img" aria-label="Diagram: your virtual server has its own reserved CPU cores">
      <rect x="1" y="1" width="318" height="138" rx="14" fill="#f2f9f6" stroke="#e7e7e7" />
      <text x="16" y="24" fontSize="11" fill="#5b6b7a" fontFamily="var(--font-inter)">One physical host</text>
      <rect x="16" y="36" width="288" height="44" rx="8" fill="#007e40" />
      <text x="160" y="63" textAnchor="middle" fontSize="12" fontWeight="600" fill="#fff" fontFamily="var(--font-poppins)">Your VPS</text>
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={16 + i * 49} y="96" width="42" height="24" rx="6" fill="#003940" />
      ))}
      <text x="160" y="134" textAnchor="middle" fontSize="10" fill="#5b6b7a" fontFamily="var(--font-inter)">Dedicated cores — reserved only for you</text>
    </svg>
  );
}

export function VpsCompare() {
  const panels = [
    {
      key: "shared" as const,
      title: "Cloud VPS — Shared",
      diagram: <SharedDiagram />,
      body: "Shared Hosting offers flexible, cost-effective solutions with reliable performance and easy management for your business needs.",
      points: ["Cost-effective", "Flexible", "Suitable for growing websites & businesses"],
      from: sharedVpsPlans[0].price,
      cta: "View Shared plans",
    },
    {
      key: "dedicated" as const,
      title: "Cloud VPS — Dedicated",
      diagram: <DedicatedDiagram />,
      body: "Cloud VPS Dedicated offers high-performance resources, full control, and unmatched scalability for your business.",
      points: ["More resources", "Greater control", "High-performance workloads"],
      from: dedicatedVpsPlans[0].price,
      cta: "View Dedicated plans",
    },
  ];
  return (
    <section id="vps" aria-labelledby="vps-title" className="section-pad scroll-mt-16">
      <div className="container-site">
        <SectionHeader
          id="vps-title"
          eyebrow="Cloud VPS"
          title="Shared or Dedicated? Here's How to Choose."
          lead="Both give you your own virtual server. The difference is whether CPU power is shared or reserved for you."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {panels.map((p, i) => (
            <Reveal key={p.key} delay={i * 0.06}>
              <article className="flex h-full flex-col rounded-3xl border border-border bg-white p-6 lg:p-8">
                {p.diagram}
                <h3 className="text-h3 mt-6">{p.title}</h3>
                <p className="mt-2 text-ink-body">{p.body}</p>
                <ul className="mt-5 space-y-2.5">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2.5 font-heading text-[15px] font-medium text-teal-900">
                      <ArrowRight aria-hidden className="size-4 text-brand-green-strong" /> {pt}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-muted-foreground">
                    From{" "}
                    <span className="font-heading text-xl font-bold text-ink tabular-nums">{p.from}</span> /monthly
                  </p>
                  <PlanLink tab="vps" vps={p.key} variant={i === 0 ? "default" : "outline"}>
                    {p.cta}
                  </PlanLink>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-center text-ink-body">
          <strong className="font-semibold text-teal-900">What does &ldquo;dedicated core&rdquo; mean?</strong> A physical CPU
          core reserved exclusively for your hosting needs, ensuring optimal performance and consistent reliability.
        </p>
      </div>
    </section>
  );
}

/* ───────────────────────── 6. Features bento ───────────────────────── */

const smallFeatures: { icon: IconT; title: string; body: string }[] = [
  { icon: Network, title: "Unlimited Subdomains", body: "Create as many subdomains as you need for your business, allowing better organization and segmentation of your website." },
  { icon: ArrowLeftRight, title: "Unlimited Bandwidth", body: "Enjoy seamless website performance with no restrictions on data transfer, even during high traffic periods." },
  { icon: Mail, title: "Mail Management", body: "Manage your business emails efficiently while keeping your inbox free of unwanted spam and ensuring secure communication." },
  { icon: Database, title: "MySQL Databases", body: "Host multiple databases to support your dynamic website or applications, giving you flexibility and scalability." },
  { icon: FileCode2, title: "PHP Version", body: "Run your website on a fast and reliable PHP 7.4 version, ensuring compatibility and better performance." },
  { icon: LockKeyhole, title: "Free SSL Certification", body: "Secure your website with free SSL certificates, boosting data encryption, trustworthiness, and customer confidence." },
];

export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="section-pad scroll-mt-16 bg-surface-mint">
      <div className="container-site">
        <SectionHeader
          id="features-title"
          eyebrow="Grow Your Business With Web Hosting"
          title="Everything You Need, Built In"
          lead="Every plan comes with the tools to build, run and protect your website."
        />

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {/* Large: cPanel */}
          <Reveal className="md:col-span-2">
            <article className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-border bg-white p-6 sm:flex-row lg:p-8">
              <div className="max-w-xs">
                <IconChip icon={LayoutDashboard} size="lg" />
                <h3 className="text-h3 mt-5">Host cPanel Control</h3>
                <p className="mt-2 text-ink-body">
                  Access an easy-to-use control panel for managing all aspects of your hosting, from email to website files.
                </p>
              </div>
              <div aria-hidden className="grid w-full max-w-56 shrink-0 grid-cols-3 content-center gap-2 self-center">
                {[Mail, Database, FileCode2, Network, DatabaseBackup, LockKeyhole].map((I, k) => (
                  <span key={k} className="flex aspect-square items-center justify-center rounded-xl border border-border bg-surface-mint">
                    <I className="size-5 text-teal-900" />
                  </span>
                ))}
              </div>
            </article>
          </Reveal>

          {smallFeatures.slice(0, 2).map((f, i) => (
            <SmallFeature key={f.title} {...f} delay={0.04 * (i + 1)} />
          ))}
          {smallFeatures.slice(2, 4).map((f, i) => (
            <SmallFeature key={f.title} {...f} delay={0.04 * i} />
          ))}

          {/* Large: Apps in 1-Click */}
          <Reveal className="md:col-span-2" delay={0.08}>
            <article className="flex h-full flex-col gap-5 rounded-3xl border border-border bg-white p-6 lg:p-8">
              <div className="flex items-start gap-4">
                <IconChip icon={MousePointerClick} size="lg" />
                <div>
                  <h3 className="text-h3">Apps in 1-Click</h3>
                  <p className="mt-2 text-ink-body">
                    Quickly set up popular applications like WordPress, Joomla, or e-commerce platforms with a single click.
                  </p>
                </div>
              </div>
              <ul className="flex flex-wrap gap-2">
                {["WordPress", "Joomla", "E-commerce"].map((a) => (
                  <li key={a} className="rounded-full border border-border bg-surface-mint px-3.5 py-1.5 font-heading text-sm font-medium text-teal-900">
                    {a}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>

          {/* Large: Backups */}
          <Reveal className="md:col-span-2">
            <article className="flex h-full flex-col gap-6 rounded-3xl border border-border bg-white p-6 lg:p-8">
              <div className="flex items-start gap-4">
                <IconChip icon={DatabaseBackup} size="lg" />
                <div>
                  <h3 className="text-h3">Free Daily Backups</h3>
                  <p className="mt-2 text-ink-body">
                    Automatically back up your website daily to ensure data safety and quick restoration if needed.
                  </p>
                </div>
              </div>
              <ol aria-label="Daily backup timeline" className="grid grid-cols-7 gap-1.5">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                  <li key={d} className="flex flex-col items-center gap-1.5">
                    <span className="flex size-8 items-center justify-center rounded-full bg-success-tint">
                      <Check aria-hidden className="size-4 text-brand-green-strong" />
                    </span>
                    <span className="text-caption text-muted-foreground">{d}</span>
                  </li>
                ))}
              </ol>
            </article>
          </Reveal>

          {smallFeatures.slice(4).map((f, i) => (
            <SmallFeature key={f.title} {...f} delay={0.04 * (i + 1)} />
          ))}
        </div>

        <a
          href="#security"
          className="group mt-5 flex flex-col gap-3 rounded-2xl bg-teal-900 px-6 py-5 text-white sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex flex-wrap items-center gap-x-5 gap-y-2 font-heading text-[15px] font-medium">
            <span className="text-white/70">Protected by</span>
            <span className="flex items-center gap-2"><ShieldAlert aria-hidden className="size-5 text-brand-green" /> DDoS Protection</span>
            <span className="flex items-center gap-2"><ShieldBan aria-hidden className="size-5 text-brand-green" /> IP Protection</span>
            <span className="flex items-center gap-2"><CloudCog aria-hidden className="size-5 text-brand-green" /> CloudFlare Security</span>
          </span>
          <span className="flex items-center gap-1.5 font-heading text-sm font-semibold text-brand-green">
            See security <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </a>
      </div>
    </section>
  );
}

function SmallFeature({ icon, title, body, delay }: { icon: IconT; title: string; body: string; delay: number }) {
  return (
    <Reveal delay={delay}>
      <article className="h-full rounded-3xl p-5 transition-colors hover:bg-white lg:p-6">
        <IconChip icon={icon} tone="white" />
        <h3 className="mt-4 font-heading text-lg font-semibold text-ink">{title}</h3>
        <p className="mt-1.5 text-[15px] leading-6 text-ink-body">{body}</p>
      </article>
    </Reveal>
  );
}

/* ───────────────────────── 7. Why ADN Cloud ───────────────────────── */

const reasons: { icon: IconT; title: string; body: string }[] = [
  { icon: BadgePercent, title: "Zero Set-up Fees", body: "Launch your cloud hosting with no setup fees and focus on growing your business without extra costs." },
  { icon: Boxes, title: "Ubuntu, CentOS, Debian & more", body: "Our cloud supports any OS and handles all app needs smoothly." },
  { icon: Maximize2, title: "Easy Resource Expansion", body: "Storage expansion takes minutes with zero data loss." },
  { icon: HandCoins, title: "Affordable Custom Solutions", body: "Customized hosting that meets your needs at budget-friendly prices, balancing quality and affordability." },
  { icon: Headset, title: "Expert Support Team", body: "Top-tier expert support for optimal server management." },
  { icon: Globe2, title: "Global Data Centers", body: "Strategically located data centers deliver unmatched service." },
  { icon: MousePointerClick, title: "Easy Management", body: "Buy domains, cloud hosting and CloudVPS, and manage them from one place." },
  { icon: Zap, title: "Fast Performance", body: "A global platform with 99.9% uptime for exceptional reliability." },
];

export function WhyAdn() {
  return (
    <section aria-labelledby="why-title" className="section-pad">
      <div className="container-site grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <SectionHeader
            id="why-title"
            eyebrow="Stay Ahead With Cloud Platform"
            title="Why Businesses Choose ADN Cloud"
          />
          <ol className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {reasons.map((r, i) => (
              <Reveal as="li" key={r.title} delay={Math.min(i, 5) * 0.04} className="flex gap-4">
                <r.icon aria-hidden className="mt-0.5 size-6 shrink-0 stroke-[1.75] text-brand-green-strong" />
                <div>
                  <h3 className="font-heading text-[17px] font-semibold text-ink">{r.title}</h3>
                  <p className="mt-1 text-[15px] leading-6 text-ink-body">{r.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
        <aside
          aria-label="ADN Cloud at a glance"
          className="relative order-first overflow-hidden rounded-3xl bg-teal-900 p-6 text-white sm:p-8 lg:order-none lg:col-span-5 lg:self-start"
        >
          <NodeGrid />
          <p className="text-eyebrow relative text-brand-green">At a glance</p>
          <dl className="relative mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10">
            {[
              ["৳0", "set-up fees"],
              ["99.9%", "uptime by SLA"],
              ["3+", "OS families supported"],
              ["Local", "support in Bangladesh"],
            ].map(([v, l]) => (
              <div key={l} className="bg-teal-900 p-5">
                <dt className="sr-only">{l}</dt>
                <dd>
                  <span className="block font-heading text-3xl font-bold text-white tabular-nums lg:text-4xl">{v}</span>
                  <span className="mt-1 block text-sm text-white/70">{l}</span>
                </dd>
              </div>
            ))}
          </dl>
          <a href="#contact" className={cn(buttonVariants({ variant: "brand" }), "relative mt-6 w-full")}>
            Talk to an expert <ArrowRight aria-hidden data-icon="inline-end" />
          </a>
        </aside>
      </div>
    </section>
  );
}

/* ───────────────────────── 9. Domains ───────────────────────── */

export function Domains() {
  const services: { icon: IconT; title: string; body: string }[] = [
    { icon: Search, title: "Domain registration", body: "Quick registration, including domain lookup and expiry checks, with multiple extensions to choose from." },
    { icon: ArrowLeftRight, title: "Domain transfer", body: "Stay online without interruption and keep all your domain needs in one place for better control." },
    { icon: RefreshCw, title: "Domain renewal", body: "Expert support for renewals, transfers, and management — so your name stays yours." },
  ];
  return (
    <section id="domains" aria-labelledby="domains-title" className="section-pad scroll-mt-16 bg-surface-mint">
      <div className="container-site grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeader
            id="domains-title"
            eyebrow="Domain Registration"
            title="Your Domain. Your Identity."
            lead="Secure your ideal domain quickly and affordably. We offer a seamless registration process, multiple extensions, and expert support for renewals, transfers, and management."
          />
          <ul className="mt-8 space-y-5">
            {services.map((s) => (
              <li key={s.title} className="flex gap-4">
                <IconChip icon={s.icon} tone="white" />
                <div>
                  <h3 className="font-heading text-[17px] font-semibold text-ink">{s.title}</h3>
                  <p className="mt-1 text-[15px] leading-6 text-ink-body">{s.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-teal-900">
            <Check aria-hidden className="size-4 text-brand-green-strong" /> Domain registration in Bangladesh, with local support
          </p>
        </div>
        <div className="self-center rounded-3xl border border-border bg-white p-6 lg:p-8">
          <h3 className="font-heading text-lg font-semibold text-ink">Popular extensions</h3>
          <ul className="mt-5 grid grid-cols-3 gap-3">
            {popularTlds.map((t) => (
              <li key={t} className="flex h-20 items-center justify-center rounded-2xl border border-border bg-surface-mint font-heading text-xl font-semibold text-teal-900">
                {t}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">Prices vary by domain extension and are shown at checkout.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href="#domain-search" className={cn(buttonVariants(), "w-full sm:w-auto")}>
              <Search aria-hidden data-icon="inline-start" /> Search your domain
            </a>
            <a href={links.domainTransfer} className={cn(buttonVariants({ variant: "outline" }), "w-full sm:w-auto")}>
              Transfer a domain
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 10. SSL ───────────────────────── */

export function Ssl() {
  const highlights = [
    "Strong encryption",
    "Secure data transmission",
    "Support for all major browsers",
    "Free installation and configuration",
    "Increased customer trust",
  ];
  return (
    <section id="ssl" aria-labelledby="ssl-title" className="section-pad scroll-mt-16">
      <div className="container-site grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <div aria-hidden className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-3xl border border-border bg-surface-mint p-6 sm:p-10">
            <div className="rounded-2xl border border-border bg-white shadow-raised">
              <div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
                <span className="size-2.5 rounded-full bg-border" />
                <span className="size-2.5 rounded-full bg-border" />
                <span className="size-2.5 rounded-full bg-border" />
              </div>
              <div className="flex items-center gap-2 px-4 py-4">
                <span className="flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-surface-mint px-3 py-2.5">
                  <LockKeyhole className="size-4 shrink-0 text-brand-green-strong" />
                  <span className="truncate text-sm text-ink-body">https://yourbusiness.com</span>
                </span>
                <span className="rounded-full bg-success-tint px-2.5 py-1 font-heading text-xs font-semibold text-brand-green-strong">Secured</span>
              </div>
              <div className="flex flex-col items-center px-6 pt-4 pb-8">
                <span className="flex size-24 items-center justify-center rounded-full bg-teal-900 ring-8 ring-mint-tint">
                  <LockKeyhole className="size-11 text-brand-green" strokeWidth={1.75} />
                </span>
                <div className="mt-6 flex gap-2">
                  <span className="rounded-full border border-border px-3 py-1 font-heading text-xs font-semibold text-teal-900">Sectigo</span>
                  <span className="rounded-full border border-border px-3 py-1 font-heading text-xs font-semibold text-teal-900">DigiCert</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-7">
          <SectionHeader
            id="ssl-title"
            eyebrow="SSL Certificates"
            title="Trusted SSL Certificates"
            lead="SSL certificates authenticate a website's identity and encrypt the connection between the user's browser and the website, ensuring secure communication."
          />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {highlights.map((h) => (
              <li key={h} className="flex items-center gap-2.5 text-ink-body">
                <span className="flex size-6 items-center justify-center rounded-full bg-success-tint">
                  <Check aria-hidden className="size-3.5 text-brand-green-strong" />
                </span>
                {h}
              </li>
            ))}
          </ul>
          <ul aria-label="Certificate types" className="mt-7 flex flex-wrap gap-2">
            {["Standard SSL", "EV SSL", "Multi-Domain SSL", "Wildcard SSL"].map((t) => (
              <li key={t} className="rounded-full bg-surface-mint px-3.5 py-1.5 font-heading text-sm font-medium text-teal-900">
                {t}
              </li>
            ))}
          </ul>
          <a href={links.sslPage} className={cn(buttonVariants({ size: "lg" }), "mt-8 w-full sm:w-auto")}>
            Explore SSL Certificates <ArrowRight aria-hidden data-icon="inline-end" />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 11. Security ───────────────────────── */

const layers: { name: string; caption: string; items: { icon: IconT; title: string; body: string }[] }[] = [
  {
    name: "Edge",
    caption: "Stops threats before they reach your server",
    items: [
      { icon: CloudCog, title: "CloudFlare Security", body: "Advanced protection including CDN and firewall." },
      { icon: ShieldAlert, title: "DDoS Protection", body: "Uninterrupted access during Distributed Denial of Service attacks." },
    ],
  },
  {
    name: "Server",
    caption: "Hardens the machine your site runs on",
    items: [
      { icon: BrickWall, title: "Firewall", body: "Firewall Protection with Imunify360." },
      { icon: ShieldBan, title: "IP Protection", body: "Block unauthorized access with IP deny rules." },
      { icon: Link2Off, title: "Hotlink Protection", body: "Prevent hotlinking of your website files." },
      { icon: FolderLock, title: "Directory Protection", body: "Secure your directories against unauthorized access." },
    ],
  },
  {
    name: "Data",
    caption: "Keeps your information private and recoverable",
    items: [
      { icon: LockKeyhole, title: "SSL Encryption", body: "Free SSL certificates encrypt every connection." },
      { icon: DatabaseBackup, title: "Free Daily Backups", body: "Quick restoration if anything goes wrong." },
    ],
  },
];

export function Security() {
  return (
    <section id="security" aria-labelledby="security-title" className="relative scroll-mt-16 overflow-hidden bg-teal-900 section-pad">
      <NodeGrid />
      <div aria-hidden className="pointer-events-none absolute -top-40 -left-40 size-[520px] rounded-full bg-brand-green/12 blur-3xl" />
      <div className="container-site relative">
        <SectionHeader
          id="security-title"
          tone="dark"
          eyebrow="Ensures Top Security"
          title="Security at Every Layer"
          lead="In today's world of information leaks, cyber security is a top priority. ADN Cloud keeps your hosting, data, and experience secure — and you prepared for any emergency."
        />
        <ol className="relative mt-12 space-y-4 before:absolute before:top-4 before:bottom-4 before:left-[19px] before:w-0.5 before:bg-brand-green/40 lg:space-y-0 lg:before:hidden">
          {layers.map((layer, li) => (
            <Reveal as="li" key={layer.name} delay={li * 0.08}>
              <div
                className={cn(
                  "relative pl-12 lg:rounded-3xl lg:border lg:border-white/10 lg:p-6 lg:pl-6",
                  li === 0 && "lg:bg-white/[0.03]",
                  li === 1 && "lg:mx-8 lg:-mt-px lg:bg-white/[0.05]",
                  li === 2 && "lg:mx-16 lg:-mt-px lg:bg-white/[0.07]",
                )}
              >
                <span aria-hidden className="absolute top-1 left-2 flex size-6 items-center justify-center rounded-full bg-brand-green font-heading text-xs font-bold text-teal-900 lg:hidden">
                  {li + 1}
                </span>
                <div className="flex flex-col gap-1 lg:flex-row lg:items-baseline lg:gap-4">
                  <h3 className="font-heading text-lg font-semibold text-white">{layer.name}</h3>
                  <p className="text-sm text-white/60">{layer.caption}</p>
                </div>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {layer.items.map((it) => (
                    <li key={it.title} className="flex gap-3 rounded-2xl border border-white/10 bg-teal-800 p-4">
                      <it.icon aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-green" />
                      <div>
                        <p className="font-heading text-[15px] font-semibold text-white">{it.title}</p>
                        <p className="mt-0.5 text-sm leading-5 text-white/70">{it.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────────────────── 12. How it works ───────────────────────── */

const steps = [
  { n: "01", title: "Choose Your Service", body: "Pick web hosting, Cloud VPS, a domain or an SSL certificate." },
  { n: "02", title: "Configure Your Resources", body: "Select your plan, operating system and add-ons in the cart." },
  { n: "03", title: "Launch & Manage", body: "Go live and manage everything from cPanel and the client portal." },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="section-pad">
      <div className="container-site">
        <SectionHeader id="how-title" eyebrow="How it works" title="Up and Running in Three Steps" />
        <ol className="relative mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
          <span aria-hidden className="absolute top-7 right-[16%] left-[16%] hidden h-0.5 bg-mint-tint md:block" />
          <span aria-hidden className="absolute top-5 bottom-5 left-5 w-0.5 bg-mint-tint md:hidden" />
          {steps.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 0.08} className="relative flex gap-5 md:flex-col md:items-center md:text-center">
              <span className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-white font-heading text-sm font-bold text-brand-green-strong md:size-14 md:text-lg">
                {s.n}
              </span>
              <div>
                <h3 className="text-h3">{s.title}</h3>
                <p className="mt-2 max-w-xs text-ink-body">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
