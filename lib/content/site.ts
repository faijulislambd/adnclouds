/** Site-wide copy and contact details — verbatim from adndiginet.com unless marked. */

import { SUPPORT_PHONE, SUPPORT_PHONE_TEL } from "@/lib/site";

export const contact = {
  hotline: { label: SUPPORT_PHONE, href: SUPPORT_PHONE_TEL },
  mobile: { label: "+8801777 770 555", href: "tel:+8801777770555" },
  email: { label: "info@adndiginet.com", href: "mailto:info@adndiginet.com" },
  registeredOffice:
    "Red Crescent Concord Tower, 19th Floor, 17 Mohakhali C/A, Dhaka-1212.",
  corporateOffice:
    "Mohakhali Tower (8th Floor), 82, Mohakhali C/A, Bir Uttam AK Khandakar Road, Dhaka-1212.",
};

const ADN = "https://adndiginet.com";
export const links = {
  portal: "https://portal.adndiginet.com/",
  domainRegister: "https://portal.adndiginet.com/cart.php?a=add&domain=register",
  domainTransfer: "https://portal.adndiginet.com/cart.php?a=add&domain=transfer",
  sslPage: `${ADN}/cloud-based-hosting-solutions-ssl-certification`,
  contact: `${ADN}/contact-us`,
  about: `${ADN}/about-company`,
  terms: `${ADN}/terms-and-conditions`,
  refund: `${ADN}/return-and-refund-policy`,
  privacy: `${ADN}/privacy-policy`,
  help: `${ADN}/faq-and-help`,
  adn: ADN,
  social: {
    facebook: "https://www.facebook.com/ADNdiginet",
    linkedin: "https://www.linkedin.com/company/adndiginet/",
    youtube: "https://www.youtube.com/channel/UCB30pmRtBWFkZP0Qvo4862Q",
  },
};

export const navItems = [
  { label: "Cloud Hosting", href: "#cloud-hosting" },
  { label: "VPS", href: "#vps" },
  { label: "Domains", href: "#domains" },
  { label: "SSL", href: "#ssl" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
] as const;

export type Faq = { q: string; a: string };

/**
 * Cloud FAQ. Q1 ("Which server to choose: Traditional or Cloud?") is intentionally
 * omitted: the published answer is a copy-paste error (SOURCE §10.2). Add it back
 * here once ADN supplies the correct answer.
 */
export const cloudFaqs: Faq[] = [
  {
    q: 'What does "dedicated core" mean?',
    a: 'A "dedicated core" refers to a physical CPU core reserved exclusively for your hosting needs, ensuring optimal performance and consistent reliability.',
  },
  {
    q: "Why is my website running slowly?",
    a: "Your website may run slowly due to high traffic, large file sizes, outdated software, or insufficient server resources. Optimizing these factors can improve speed.",
  },
  {
    q: "What add-ons do you offer?",
    a: "We offer a range of add-ons, including SSL certificates, additional storage, advanced security features, and backup solutions to enhance your hosting experience.",
  },
  {
    q: "What is a data center?",
    a: "A data center is a secure facility that houses servers and network equipment to store, manage, and deliver data for websites and applications.",
  },
  {
    q: "Where are your data center locations?",
    a: "Our data centers are strategically located across multiple regions to ensure high availability, low latency, and improved performance worldwide.",
  },
];

export const domainFaqs: Faq[] = [
  {
    q: "How do I register a domain name?",
    a: "Choose a domain name, check availability, and follow the steps to purchase and register it.",
  },
  {
    q: "What is the cost of domain registration?",
    a: "Prices vary by domain extension. We offer affordable options for all budgets.",
  },
  {
    q: "Can I transfer my domain to your platform?",
    a: "Yes, you can transfer your domain easily using our simple transfer process.",
  },
  {
    q: "How can I check the expiry date of my domain?",
    a: "Use our domain expiry check tool to track your domain's registration and renewal status.",
  },
  {
    q: "Do you provide domain registration in Bangladesh?",
    a: "Yes, we offer domain registration in Bangladesh with local support for easy management.",
  },
];

/**
 * TLDs offered in the search selector. Names only — prices must come from WHMCS
 * (GetTLDPricing) at runtime; no TLD prices are published on the source site.
 */
export const popularTlds = [".com", ".net", ".org", ".info", ".com.bd", ".net.bd"];
