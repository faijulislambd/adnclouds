import type { Metadata } from "next";
import { versionNumber, type Version } from "@/lib/version";

export const pages = [
  { slug: "", label: "Home", title: "Cloud Hosting, VPS, Domains and SSL", description: "Cloud hosting, Cloud VPS, domains and SSL certificates from ADN DigiNet. Published prices in Taka, zero set-up fees and a 99.9% uptime SLA." },
  { slug: "hosting", label: "Hosting", title: "Cloud Hosting", description: "SSD web hosting from 2 GB to 320 GB with free SSL, unlimited bandwidth, CloudLinux OS and a 99.9% uptime guarantee by SLA." },
  { slug: "vps", label: "VPS", title: "Cloud VPS", description: "Shared Cloud VPS from ৳1,255 a month and Dedicated Cloud VPS from ৳6,383 a month. Run Ubuntu, CentOS or Debian with zero set-up fees." },
  { slug: "domains", label: "Domains", title: "Domain Registration", description: "Search, register, transfer and renew domain names with local support in Bangladesh from ADN DigiNet." },
  { slug: "ssl", label: "SSL", title: "SSL Certificates", description: "Standard, OV, EV, Multi-Domain and Wildcard SSL certificates with free installation and configuration." },
  { slug: "pricing", label: "Pricing", title: "Plans and Prices", description: "Every ADN Cloud plan on one page: web hosting, Shared VPS, Dedicated VPS and paid add-ons, all priced in Bangladeshi Taka." },
  { slug: "support", label: "Support", title: "Support and Contact", description: "Answers to common questions, plus the ADN Cloud hotline, email, contact form and office addresses in Dhaka." },
] as const;

export type PageSlug = (typeof pages)[number]["slug"];

/** "Cloud VPS" → "Cloud VPS · ADN Cloud (Version 2)" */
export const versionTitle = (version: Version, title: string) => `${title} · ADN Cloud (Version ${versionNumber(version)})`;

export function pageMeta(version: Version, slug: PageSlug): Metadata {
  const { title, description } = pages.find((p) => p.slug === slug)!;
  return { title: versionTitle(version, title), description };
}
