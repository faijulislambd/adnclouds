export const SSL_PRICE = "Call for pricing";

/** One-line descriptions are our own wording. ADN to approve. */
const types = {
  standard: { name: "Standard SSL", body: "Everyday encryption for a website." },
  ov: { name: "Organization Validation (OV) SSL", body: "Confirms the organization behind the website." },
  ev: { name: "EV SSL", body: "Extended validation: the most thorough identity check." },
  multi: { name: "Multi-Domain SSL", body: "Covers several domains with one certificate." },
  wildcard: { name: "Wildcard SSL", body: "Covers a domain and its subdomains." },
};

export const sslBrands = [
  { id: "sectigo", name: "Sectigo", body: "Trusted, affordable encryption to secure websites and protect data.", types: [types.standard, types.ev, types.multi, types.wildcard] },
  { id: "digicert", name: "DigiCert", body: "Enterprise-grade encryption and trusted security for websites and online transactions.", types: [types.ov, types.ev, types.multi, types.wildcard] },
] as const;

export const sslHighlights = [
  "Simple, affordable, and accessible",
  "World-class customer service",
  "Super-fast loading time",
  "$5,000-$1,750,000 warranty",
  "100% data safety",
  "Free installation and configuration",
  "SEO Compatible",
  "Easy monthly billing",
];

export const whySsl = [
  { title: "Increase site transaction rates", body: "Visitors are more willing to buy from a site they trust." },
  { title: "Eliminate browser security warnings", body: "Browsers expect encryption on every page and warn visitors without it." },
  { title: "Improve SEO ranking", body: "Search engines prioritize secure sites over insecure ones." },
  { title: "Maintain compliance", body: "Protect sensitive data to meet compliance standards." },
];
