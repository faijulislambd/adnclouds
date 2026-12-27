/** Product facts used by every version. Icons are attached in components/shared/icons.ts. */
export const hostingFeatures = [
  { id: "subdomains", title: "Unlimited Sub Domains", body: "Create as many subdomains as you need for your business." },
  { id: "bandwidth", title: "Unlimited Bandwidth", body: "No restrictions on data transfer, even during high traffic periods." },
  { id: "mail", title: "Mail Management", body: "Manage business email and keep your inbox free of unwanted spam." },
  { id: "mysql", title: "MySQL Databases", body: "Host multiple databases for your website or applications." },
  { id: "cpanel", title: "cPanel Control", body: "One control panel for everything from email to website files." },
  { id: "apps", title: "Apps in 1-Click", body: "Set up WordPress, Joomla or an e-commerce platform with a single click." },
  { id: "ip", title: "IP Protection", body: "Blocks unauthorized access and hotlinking, and secures your directories." },
  { id: "php", title: "PHP 7.4", body: "Run your website on PHP 7.4." },
  { id: "ddos", title: "DDoS Protection", body: "Safeguards your website from Distributed Denial of Service attacks." },
  { id: "backups", title: "Free Daily Backups", body: "Your website is backed up automatically every day." },
  { id: "ssl", title: "Free SSL Certificate", body: "Encrypts the connection between your visitors and your website." },
  { id: "cloudflare", title: "Cloudflare Security", body: "Includes CDN and firewall." },
] as const;

export const reasons = [
  { id: "setup", title: "Zero Set-up Fees", body: "Launch your cloud hosting without paying a set-up fee." },
  { id: "os", title: "Supports Ubuntu, CentOS, Debian etc.", body: "Storage expansion takes minutes, with zero data loss." },
  { id: "pricing", title: "Affordable Pricing for Custom Solutions", body: "Customized hosting that balances quality and budget." },
  { id: "team", title: "Expert Support Team + Global Data Centers", body: "Expert support and strategically located data centers." },
  { id: "simple", title: "Without Technical Knowledge", body: "A user-friendly cPanel lets you manage everything from a single dashboard." },
  { id: "manage", title: "Easily Manageable", body: "Buy new services and manage existing ones in one place." },
  { id: "fast", title: "Fast & Strong", body: "A platform built for speed, with 99.9% uptime." },
  { id: "security", title: "Ensures Top Security", body: "SSL, DDoS protection, spam filtering, IP deny, HotLink & directory protection, and free daily backups." },
] as const;

export const securityLayers = [
  { id: "edge", name: "Edge", body: "Traffic is filtered before it reaches your server.", items: ["Cloudflare CDN + firewall", "DDoS protection"] },
  { id: "server", name: "Server", body: "Access to your site is controlled.", items: ["IP deny", "HotLink protection", "Directory protection", "Spam filtering"] },
  { id: "data", name: "Data", body: "Your information stays private and recoverable.", items: ["SSL certificates", "Free daily backups"] },
] as const;

export const domainServices = [
  { id: "register", title: "Register", body: "Quick registration, including domain lookup and expiry checks." },
  { id: "transfer", title: "Transfer", body: "Stay online without interruption and keep all your domains in one place." },
  { id: "renew", title: "Renew", body: "Expert support for renewals, transfers and management." },
] as const;

export const defaultTlds = [".com", ".net", ".org", ".com.bd"];
