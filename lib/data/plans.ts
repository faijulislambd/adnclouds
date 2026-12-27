/**
 * ADN Cloud plans: the single source of truth for every design version.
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
  hosting("Hosting Standard", "15 GB SSD Storage", 15, "৳8,000", "1.5 GB", 1.5, [PARKING, DDOS, SEO, MIGRATION], { pid: 309, popular: true }),
  hosting("Hosting Standard", "20 GB SSD Storage", 20, "৳9,600", "2 GB", 2, [SEO, FIREWALL, LITESPEED, RESTORE], { pid: 310 }),
  hosting("Hosting Business", "Easy 25 GB", 25, "৳15,083", "2.5 GB", 2.5, [PARKING, DDOS, SEO, MIGRATION], { pid: 180 }),
  hosting("Hosting Business", "Easy 50 GB", 50, "৳30,344", "5 GB", 5, [SEO, FIREWALL, LITESPEED, RESTORE], { pid: 181, popular: true }),
  hosting("Hosting Business", "Easy 80GB", 80, "৳47,734", "8 GB", 8, [SEO, FIREWALL, RESTORE], { pid: 182 }),
  hosting("Hosting Enterprise", "Easy 160 GB", 160, "৳97,065", "8 GB", 8, [SEO, FIREWALL, RESTORE], { pid: 183, popular: true }),
  hosting("Hosting Enterprise", "Easy 320 GB", 320, "৳1,90,939", "8 GB", 8, [SEO, FIREWALL, RESTORE], { pid: 184 }),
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
    included: [`RAM: ${ram}GB`, `${cpuLabel}: ${cpu}`, `Storage: ${storage}GB`, `Bandwidth: ${bandwidth}TB`],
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
  vps("dedicated", 4, "Basic", "৳6,383", 2, 80, 4, { pid: 190 }),
  vps("dedicated", 8, "Standard", "৳14,317", 4, 160, 5, { pid: 192, popular: true }),
  vps("dedicated", 16, "Advanced", "৳28,355", 8, 320, 6, { pid: 193 }),
  vps("dedicated", 32, "Pro", "৳56,429", 16, 640, 7, { pid: 194 }),
  vps("dedicated", 64, "Enterprise", "৳1,12,579", 32, 1280, 8, { pid: 195 }),
  vps("dedicated", 96, "Elite", "৳1,68,728", 48, 1920, 9, { pid: 196 }),
  vps("dedicated", 128, "Ultimate", "৳2,24,877", 50, 2500, 10, { pid: 197 }),
];

export const products: Record<Product, { name: string; short: string; plans: Plan[]; blurb: string; tagline: string }> = {
  hosting: {
    name: "Web Hosting",
    short: "Web Hosting",
    plans: hostingPlans,
    blurb: "Billed yearly. Every plan includes a free basic SSL certificate and unlimited bandwidth.",
    tagline: "Billed yearly, with free basic SSL and unlimited bandwidth",
  },
  shared: {
    name: "Cloud VPS – Shared",
    short: "Shared VPS",
    plans: sharedPlans,
    blurb: "Billed monthly. Flexible, cost-effective virtual servers with shared CPU.",
    tagline: "Shared Hosting offers flexible, cost-effective solutions with reliable performance and easy management for your business needs",
  },
  dedicated: {
    name: "Cloud VPS – Dedicated",
    short: "Dedicated VPS",
    plans: dedicatedPlans,
    blurb: "Billed monthly. High-performance resources with CPU cores reserved for you.",
    tagline: "Cloud VPS Dedicated offers high-performance resources, full control, and unmatched scalability for your business.",
  },
};

export const productKeys = Object.keys(products) as Product[];
export const allPlans: Plan[] = productKeys.flatMap((k) => products[k].plans);

/** Where a slider starts: the product's first Popular plan. */
export const popularIndex = (product: Product) => Math.max(products[product].plans.findIndex((p) => p.popular), 0);

/** What the plan slider measures: SSD storage for hosting, RAM for VPS. */
export const planSize = (plan: Plan) => ({ amount: plan.specs[0].amount, unit: plan.product === "hosting" ? "SSD" : "RAM" });

/** "Shared 2 GB, Small Business, ৳2,619 per month" */
export const planText = (plan: Plan) => `${plan.label}, ${plan.tier}, ${plan.price} per ${plan.period === "Year" ? "year" : "month"}`;

export const operatingSystems = ["Ubuntu", "CentOS", "Debian"] as const;

const byId = (id: string) => allPlans.find((p) => p.id === id)!;

/** "What are you building?" suggestions. The pairing is our recommendation; plan data comes from above. */
export const useCases = [
  { id: "website", label: "A website", plan: byId("hosting-5"), why: "Room for a business site, with LiteSpeed and the Imunify360 firewall." },
  { id: "store", label: "An online store", plan: byId("hosting-20"), why: "More memory for carts and checkouts, plus backup restore options." },
  { id: "app", label: "A web app", plan: byId("shared-2"), why: "Your own virtual server, running the operating system you choose." },
  { id: "traffic", label: "A high-traffic platform", plan: byId("dedicated-8"), why: "Four processor cores reserved for you, so busy hours stay steady." },
] as const;
