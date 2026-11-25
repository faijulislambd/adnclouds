/**
 * ADN Cloud pricing — SINGLE SOURCE OF TRUTH for prices and specs.
 * Values are verbatim from adndiginet.com (captured 2026-11-25).
 * See design-system/adn-cloud/SOURCE-CONTENT.md before changing anything here.
 */

export const PORTAL_URL = "https://portal.adndiginet.com/";
const cart = (pid: number) =>
  `https://portal.adndiginet.com/cart.php?currency=2&a=add&pid=${pid}`;

export type WebHostingPlan = {
  id: string;
  name: string;
  /** Designer microcopy — pending ADN approval. */
  description: string;
  storage: string;
  price: string | null;
  period: "Year";
  popular?: boolean;
  href: string | null;
  features: string[];
};

export const webHostingPlans: WebHostingPlan[] = [
  {
    id: "hosting-basic",
    name: "Hosting Basic",
    description: "For personal sites and first projects",
    storage: "2GB SSD Storage",
    price: "৳2,300",
    period: "Year",
    href: cart(83),
    features: [
      "512 MB Virtual Memory",
      "Free Basic SSL Certificate",
      "Unlimited Bandwidth",
      "DDOS Protection",
      "Powerful Attracta SEO Tools",
      "CloudLinux OS",
      "Free Website Migration",
      "99.9% Uptime Guarantee by SLA",
    ],
  },
  {
    id: "hosting-standard",
    name: "Hosting Standard",
    description: "For small business websites",
    storage: "5 GB SSD Storage",
    price: "৳4,000",
    period: "Year",
    popular: true,
    href: cart(85),
    features: [
      "1 GB Virtual Memory",
      "Free Basic SSL Certificate",
      "Unlimited Bandwidth",
      // Source spells this "Attract"; normalised to the product name (SOURCE §10.3).
      "Powerful Attracta SEO Tools",
      "CloudLinux OS",
      "Firewall Protection Imunify360",
      "Powerful LiteSpeed Webserver",
      "Backup Restore Options",
      "99.9% Uptime Guarantee by SLA",
    ],
  },
  {
    id: "hosting-business",
    name: "Hosting Business",
    description: "For busy sites that need more room",
    storage: "10 GB SSD Storage",
    price: "৳6,400",
    period: "Year",
    href: cart(308),
    features: [
      "1 GB Virtual Memory",
      "Free Basic SSL Certificate",
      "Unlimited Bandwidth",
      "Powerful Attracta SEO Tools",
      "CloudLinux OS",
      "Firewall Protection Imunify360",
      "Powerful LiteSpeed Webserver",
      "Backup Restore Options",
      "99.9% Uptime Guarantee by SLA",
    ],
  },
];

export type VpsPlan = {
  id: string;
  name: string;
  tier: string;
  price: string;
  ram: string;
  cpu: string;
  storage: string;
  bandwidth: string;
  popular?: boolean;
  href: string;
};

export const sharedVpsPlans: VpsPlan[] = [
  { id: "shared-1", name: "Shared 1 GB", tier: "Basic", price: "৳1,255", ram: "1GB", cpu: "1", storage: "25GB", bandwidth: "1TB", href: cart(187) },
  { id: "shared-2", name: "Shared 2 GB", tier: "Small Business", price: "৳2,619", ram: "2GB", cpu: "1", storage: "50GB", bandwidth: "2TB", popular: true, href: cart(188) },
  { id: "shared-4", name: "Shared 4 GB", tier: "Pro", price: "৳4,959", ram: "4GB", cpu: "2", storage: "80GB", bandwidth: "4TB", href: cart(189) },
  { id: "shared-8", name: "Shared 8 GB", tier: "Prime", price: "৳9,638", ram: "8GB", cpu: "4", storage: "160GB", bandwidth: "5TB", href: cart(191) },
  { id: "shared-16", name: "Shared 16 GB", tier: "Advanced", price: "৳18,996", ram: "16GB", cpu: "6", storage: "320GB", bandwidth: "8TB", href: cart(198) },
];

/** Dedicated WHMCS pids were not published — CTAs go to the portal until ADN supplies them (SOURCE §10.7). */
export const dedicatedVpsPlans: VpsPlan[] = [
  { id: "dedicated-4", name: "Dedicated 4 GB", tier: "Basic", price: "৳6,383", ram: "4GB", cpu: "2", storage: "80GB", bandwidth: "4TB", href: PORTAL_URL },
  { id: "dedicated-8", name: "Dedicated 8 GB", tier: "Standard", price: "৳14,317", ram: "8GB", cpu: "4", storage: "160GB", bandwidth: "5TB", popular: true, href: PORTAL_URL },
  { id: "dedicated-16", name: "Dedicated 16 GB", tier: "Advanced", price: "৳28,355", ram: "16GB", cpu: "8", storage: "320GB", bandwidth: "6TB", href: PORTAL_URL },
  { id: "dedicated-32", name: "Dedicated 32 GB", tier: "Pro", price: "৳56,429", ram: "32GB", cpu: "16", storage: "640GB", bandwidth: "7TB", href: PORTAL_URL },
  { id: "dedicated-64", name: "Dedicated 64 GB", tier: "Enterprise", price: "৳1,12,579", ram: "64GB", cpu: "32", storage: "1280GB", bandwidth: "8TB", href: PORTAL_URL },
  { id: "dedicated-96", name: "Dedicated 96 GB", tier: "Elite", price: "৳1,68,728", ram: "96GB", cpu: "48", storage: "1920GB", bandwidth: "9TB", href: PORTAL_URL },
  { id: "dedicated-128", name: "Dedicated 128 GB", tier: "Ultimate", price: "৳2,24,877", ram: "128GB", cpu: "50", storage: "2500GB", bandwidth: "10TB", href: PORTAL_URL },
];

export const CALL_FOR_PRICE = "Call for Updated Price";

export type AddOn = { item: string; shared: string; dedicated: string };

export const addOns: AddOn[] = [
  { item: "Extra Storage- 10GB (Monthly)", shared: CALL_FOR_PRICE, dedicated: "৳156" },
  { item: "Extra Storage- 20GB (Monthly)", shared: CALL_FOR_PRICE, dedicated: "৳310" },
  { item: "Extra Storage- 50GB (Monthly)", shared: CALL_FOR_PRICE, dedicated: "৳774" },
  { item: "Load-Balancer (Monthly)", shared: CALL_FOR_PRICE, dedicated: "৳1,547" },
  { item: "cPanel - 1 Account (Monthly)", shared: CALL_FOR_PRICE, dedicated: "৳2,320" },
  { item: "cPanel - 2 to 5 Accounts (Monthly)", shared: CALL_FOR_PRICE, dedicated: "৳3,401" },
  { item: "SSL Certificate (Yearly)", shared: CALL_FOR_PRICE, dedicated: "৳4,640" },
];
