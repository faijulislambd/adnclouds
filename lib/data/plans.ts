/**
 * ADN Cloud plans: the single source of truth for /v1, /v2 and /v3.
 * Prices are display strings on purpose: South Asian grouping (৳1,90,939), never recomputed.
 */
export const CART_URL = "https://portal.adndiginet.com/cart.php";
/** Deep link when the WHMCS product id is known, otherwise the cart. */
const order = (pid?: number) => (pid ? `${CART_URL}?currency=2&a=add&pid=${pid}` : CART_URL);

export type Product = "hosting" | "shared" | "dedicated";

export type Plan = {
  id: string;
  product: Product;
  /** Small plan label, e.g. "Shared 2 GB". */
  label: string;
  /** Tier name, e.g. "Small Business". */
  tier: string;
  price: string;
  period: "Year" | "monthly";
  popular: boolean;
  href: string;
  /** Headline specs. `amount` drives the spec bars; `value` is what people read. */
  specs: { key: "memory" | "cpu" | "storage" | "bandwidth"; label: string; value: string; amount: number }[];
  included: string[];
};

const hostingBase = [
  "Free Basic SSL Certificate",
  "Unlimited Bandwidth",
  "CloudLinux OS",
  "99.9% Uptime Guarantee by SLA",
];
const SEO = "Powerful Attracta SEO Tools";
const DDOS = "DDOS Protection";
const MIGRATION = "Free Website Migration";
const PARKING = "Free Domain Parking";
const FIREWALL = "Firewall Protection Imunify360";
const LITESPEED = "LiteSpeed Webserver";
const RESTORE = "Backup Restore Options";

export const hostingTiers = ["Hosting Basic", "Hosting Standard", "Hosting Business", "Hosting Enterprise"] as const;
export type HostingTier = (typeof hostingTiers)[number];

const hosting = (
  tier: HostingTier,
  label: string,
  gb: number,
  price: string,
  memory: string,
  memoryGb: number,
  extras: string[],
  opts: { popular?: boolean; pid?: number } = {},
): Plan => ({
  id: `hosting-${gb}`,
  product: "hosting",
  label,
  tier,
  price,
  period: "Year",
  popular: !!opts.popular,
  href: order(opts.pid),
  specs: [
    { key: "storage", label: "SSD storage", value: `${gb} GB`, amount: gb },
    { key: "memory", label: "Virtual memory", value: memory, amount: memoryGb },
  ],
  included: [`${memory} Virtual Memory`, ...extras, ...hostingBase],
});

export const hostingPlans: Plan[] = [
  hosting("Hosting Basic", "2GB SSD Storage", 2, "৳2,300", "512 MB", 0.5, [DDOS, SEO, MIGRATION], { pid: 83 }),
  hosting("Hosting Basic", "5 GB SSD Storage", 5, "৳4,000", "1 GB", 1, [SEO, FIREWALL, LITESPEED, RESTORE], { pid: 85, popular: true }),
  hosting("Hosting Basic", "10 GB SSD Storage", 10, "৳6,400", "1 GB", 1, [SEO, FIREWALL, LITESPEED, RESTORE], { pid: 308 }),
  hosting("Hosting Standard", "15 GB SSD Storage", 15, "৳8,000", "1.5 GB", 1.5, [PARKING, DDOS, SEO, MIGRATION], { popular: true }),
  hosting("Hosting Standard", "20 GB SSD Storage", 20, "৳9,600", "2 GB", 2, [SEO, FIREWALL, LITESPEED, RESTORE]),
  hosting("Hosting Business", "Easy 25 GB", 25, "৳15,083", "2.5 GB", 2.5, [PARKING, DDOS, SEO, MIGRATION]),
  hosting("Hosting Business", "Easy 50 GB", 50, "৳30,344", "5 GB", 5, [SEO, FIREWALL, LITESPEED, RESTORE], { popular: true }),
  hosting("Hosting Business", "Easy 80GB", 80, "৳47,734", "8 GB", 8, [SEO, FIREWALL, RESTORE]),
  hosting("Hosting Enterprise", "Easy 160 GB", 160, "৳97,065", "8 GB", 8, [SEO, FIREWALL, RESTORE], { popular: true }),
  hosting("Hosting Enterprise", "Easy 320 GB", 320, "৳1,90,939", "8 GB", 8, [SEO, FIREWALL, RESTORE]),
];

const vps = (
  product: "shared" | "dedicated",
  ram: number,
  tier: string,
  price: string,
  cpu: number,
  storage: number,
  bandwidth: number,
  opts: { popular?: boolean; pid?: number } = {},
): Plan => {
  const cpuLabel = product === "shared" ? "Shared CPU" : "Processor Core";
  return {
    id: `${product}-${ram}`,
    product,
    label: `${product === "shared" ? "Shared" : "Dedicated"} ${ram} GB`,
    tier,
    price,
    period: "monthly",
    popular: !!opts.popular,
    href: order(opts.pid),
    specs: [
      { key: "memory", label: "RAM", value: `${ram}GB`, amount: ram },
      { key: "cpu", label: cpuLabel, value: `${cpu}`, amount: cpu },
      { key: "storage", label: "Storage", value: `${storage}GB`, amount: storage },
      { key: "bandwidth", label: "Bandwidth", value: `${bandwidth}TB`, amount: bandwidth },
    ],
    included: [`${ram}GB RAM`, `${cpu} ${cpuLabel}`, `${storage}GB Storage`, `${bandwidth}TB Bandwidth`],
  };
};

export const sharedPlans: Plan[] = [
  vps("shared", 1, "Basic", "৳1,255", 1, 25, 1, { pid: 187 }),
  vps("shared", 2, "Small Business", "৳2,619", 1, 50, 2, { pid: 188, popular: true }),
  vps("shared", 4, "Pro", "৳4,959", 2, 80, 4, { pid: 189 }),
  vps("shared", 8, "Prime", "৳9,638", 4, 160, 5, { pid: 191 }),
  vps("shared", 16, "Advanced", "৳18,996", 6, 320, 8, { pid: 198 }),
];

export const dedicatedPlans: Plan[] = [
  vps("dedicated", 4, "Basic", "৳6,383", 2, 80, 4),
  vps("dedicated", 8, "Standard", "৳14,317", 4, 160, 5, { popular: true }),
  vps("dedicated", 16, "Advanced", "৳28,355", 8, 320, 6),
  vps("dedicated", 32, "Pro", "৳56,429", 16, 640, 7),
  vps("dedicated", 64, "Enterprise", "৳1,12,579", 32, 1280, 8),
  vps("dedicated", 96, "Elite", "৳1,68,728", 48, 1920, 9),
  vps("dedicated", 128, "Ultimate", "৳2,24,877", 50, 2500, 10),
];

export const products: Record<Product, { name: string; short: string; plans: Plan[]; blurb: string }> = {
  hosting: {
    name: "Web Hosting",
    short: "Hosting",
    plans: hostingPlans,
    blurb: "Billed yearly. Every plan includes a free basic SSL certificate and unlimited bandwidth.",
  },
  shared: {
    name: "Cloud VPS: Shared",
    short: "Shared VPS",
    plans: sharedPlans,
    blurb: "Billed monthly. Flexible, cost-effective virtual servers with shared CPU.",
  },
  dedicated: {
    name: "Cloud VPS: Dedicated",
    short: "Dedicated VPS",
    plans: dedicatedPlans,
    blurb: "Billed monthly. High-performance resources with CPU cores reserved for you.",
  },
};

export const operatingSystems = ["Ubuntu", "CentOS", "Debian"] as const;

const byId = (id: string) => [...hostingPlans, ...sharedPlans, ...dedicatedPlans].find((p) => p.id === id)!;

/** "What are you building?" suggestions. The pairing is our recommendation; plan data comes from above. */
export const useCases = [
  { id: "website", label: "A website", plan: byId("hosting-5"), why: "Room for a business site, with LiteSpeed and the Imunify360 firewall." },
  { id: "store", label: "An online store", plan: byId("hosting-20"), why: "More memory for carts and checkouts, plus backup restore options." },
  { id: "app", label: "A web app", plan: byId("shared-2"), why: "Your own virtual server, running the operating system you choose." },
  { id: "traffic", label: "A high-traffic platform", plan: byId("dedicated-8"), why: "Four processor cores reserved for you, so busy hours stay steady." },
] as const;
