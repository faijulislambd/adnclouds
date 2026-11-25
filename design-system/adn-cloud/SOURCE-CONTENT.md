# ADN Cloud — Source-of-Truth Content

Captured **2026-11-25** by rendering the live pages in headless Chrome (the site renders client-side; plain HTTP returns an empty shell).
Everything in this file is **verbatim from adndiginet.com**. Pages and components must read prices/specs from a single data file built from this document — never retype them inside components.

Sources:
- `https://adndiginet.com/adn-cloud-platform` (web hosting, features, key services, FAQ)
- `https://adndiginet.com/cloud-based-hosting-solutions` (Cloud VPS Shared + Dedicated, key features, add-ons)
- `https://adndiginet.com/domain-registration`
- `https://adndiginet.com/cloud-based-hosting-solutions-ssl-certification`

> ⚠️ = discrepancy or source defect. See **§9 Open questions** — each needs an ADN decision before launch.

---

## 1. Web Hosting (billed yearly)

Section copy: **"Reliable, Scalable, and Speedy" / "Web Hosting Solutions"** — "Our hosting plans are specifically designed to grow with your business needs. Easily scale your website to handle more traffic as you expand."

| Plan | Storage | Price | Badge | CTA (WHMCS) |
|---|---|---|---|---|
| Hosting Basic | 2GB SSD Storage | ৳2,300 /Year | — | `cart.php?currency=2&a=add&pid=83` |
| Hosting Standard | 5 GB SSD Storage | ৳4,000 /Year | **Popular** | `cart.php?currency=2&a=add&pid=85` |
| Hosting Business | 10 GB SSD Storage | ৳6,400 /Year | — | `cart.php?currency=2&a=add&pid=308` |
| Hosting Enterprise | ⚠️ tab label exists, **no card, no price published** | — | — | — |

CTA base: `https://portal.adndiginet.com/`

**Hosting Basic — What's included**
- 512 MB Virtual Memory
- Free Basic SSL Certificate
- Unlimited Bandwidth
- DDOS Protection
- Powerful Attracta SEO Tools
- CloudLinux OS
- Free Website Migration
- 99.9% Uptime Guarantee by SLA

**Hosting Standard — What's included**
- 1 GB Virtual Memory
- Free Basic SSL Certificate
- Unlimited Bandwidth
- Powerful Attract SEO Tools ⚠️ ("Attracta" on Basic)
- CloudLinux OS
- Firewall Protection Imunify360
- Powerful LiteSpeed Webserver
- Backup Restore Options
- 99.9% Uptime Guarantee by SLA

**Hosting Business — What's included**
- 1 GB Virtual Memory
- Free Basic SSL Certificate
- Unlimited Bandwidth
- Powerful Attract SEO Tools ⚠️
- CloudLinux OS
- Firewall Protection Imunify360
- Powerful LiteSpeed Webserver
- Backup Restore Options
- 99.9% Uptime Guarantee by SLA

Under the plans: **"Worried About Hosting Hassles!"** — Contact Us — 09610-770 555

---

## 2. Cloud VPS — Shared (billed monthly)

Tab copy: **"Cloud VPS-Shared"** — "Shared Hosting offers flexible, cost-effective solutions with reliable performance and easy management for your business needs"

| Plan | Tier | Price | RAM | Shared CPU | Storage | Bandwidth | Badge | CTA pid |
|---|---|---|---|---|---|---|---|---|
| Shared 1 GB | Basic | ৳1,255 /monthly | 1GB | 1 | 25GB | 1TB | — | 187 |
| Shared 2 GB | Small Business | ৳2,619 /monthly | 2GB | 1 | 50GB | 2TB | **Popular** | 188 |
| Shared 4 GB | Pro | ৳4,959 /monthly | 4GB | 2 | 80GB | 4TB | — | 189 |
| Shared 8 GB | **Prime** ⚠️ | ৳9,638 /monthly | 8GB | 4 | 160GB | 5TB | — | 191 |
| Shared 16 GB | **Advanced** ⚠️ | ৳18,996 /monthly | 16GB | 6 | 320GB | 8TB | — | 198 |

⚠️ The design brief called these "Basic" and "pro"; the live site says **Prime** and **Advanced**. The site is the source of truth, so the design uses Prime / Advanced.

## 3. Cloud VPS — Dedicated (billed monthly)

Tab copy: **"Cloud VPS-Dedicated"** — "Cloud VPS Dedicated offers high-performance resources, full control, and unmatched scalability for your business."

| Plan | Tier | Price | RAM | Processor Core | Storage | Bandwidth | Badge |
|---|---|---|---|---|---|---|---|
| Dedicated 4 GB | Basic | ৳6,383 /monthly | 4GB | 2 | 80GB | 4TB | — |
| Dedicated 8 GB | Standard | ৳14,317 /monthly | 8GB | 4 | 160GB | 5TB | **Popular** |
| Dedicated 16 GB | Advanced | ৳28,355 /monthly | 16GB | 8 | 320GB | 6TB | — |
| Dedicated 32 GB | Pro | ৳56,429 /monthly | 32GB | 16 | 640GB | 7TB | — |
| Dedicated 64 GB | Enterprise | ৳1,12,579 /monthly | 64GB | 32 | 1280GB | 8TB | — |
| Dedicated 96 GB | Elite | ৳1,68,728 /monthly | 96GB | 48 | 1920GB | 9TB | — |
| Dedicated 128 GB | Ultimate | ৳2,24,877 /monthly | 128GB | 50 ⚠️ | 2500GB | 10TB | — |

- Prices use South-Asian digit grouping (৳1,12,579) — **keep this format**; do not reformat to 112,579.
- ⚠️ Dedicated WHMCS `pid`s were not captured — confirm with ADN.
- ⚠️ 128 GB shows 50 cores (series pattern suggests 64) — preserve as published, confirm.

---

## 4. Paid Add-ons

Note shown above the table: "To Add These Items, Please First Select A Package From The Options Above, And Then Proceed To Add The Desired Items From Your Cart"
Column headers: **Item** | **Price per Month (Items can be added from the cart)**

| Item | Shared add-ons | Dedicated add-ons |
|---|---|---|
| Extra Storage- 10GB (Monthly) | Call for Updated Price | ৳156 |
| Extra Storage- 20GB (Monthly) | Call for Updated Price | ৳310 |
| Extra Storage- 50GB (Monthly) | Call for Updated Price | ৳774 |
| Load-Balancer (Monthly) | Call for Updated Price | ৳1,547 |
| cPanel - 1 Account (Monthly) | Call for Updated Price | ৳2,320 |
| cPanel - 2 to 5 Accounts (Monthly) | Call for Updated Price | ৳3,401 |
| SSL Certificate (Yearly) | Call for Updated Price | ৳4,640 |

Tab copy:
- **Paid Add-ons for Shared** — "Boost Your Experience With Shared Paid Add-Ons for Enhanced Features"
- **Paid Add-ons for Dedicated** — "Enhance Your Experience With Dedicated Paid Add-Ons for Advanced Features"

---

## 5. Platform messaging

**Cloud Hosting Solutions hero** — "Reliable, Secure, and Scalable" / "Cloud Hosting Solutions" — "Affordable cloud platform to launch and scale your website effortlessly fast, flexible, and built for growth!"

**"Stay Ahead With Cloud Platform"**
- **Zero Set-up Fees** — Launch your cloud hosting with no setup fees and focus exclusively on growing your business without extra costs.
- **Facilitate with - Ubuntu, CentOS, Debian etc.** — Our cloud supports any OS and handles all app needs smoothly. Storage expansion takes minutes with zero data loss.
- **Affordable Pricing for Custom Solutions** — Get customized hosting solutions that meet your needs at budget-friendly prices, balancing quality and affordability.
- **Expert Support Team / Global Data Centers** — Our top-tier expert support and strategically located data centers deliver unmatched service for optimal server management.

**Key Features** — "Explore ADN Cloud Platform's key features for optimal performance, scalability, and security"
- **Without Technical Knowledge** — Many people avoid cloud computing due to its complexity, but ADN Diginet simplifies it with CloudEasy. Featuring a user-friendly cPanel, it lets you manage everything easily from a single dashboard.
- **Easily Manageable** — Cloud makes it easy to purchase new services and manage existing ones. Buy domains, cloud hosting, and CloudVPS directly from our website and get started quickly. Log in to access support, purchase additional services, or calculate your cloud costs.
- **Fast & Strong** — Cloud offers the fastest web hosting with a global platform and 99.9% uptime, ensuring exceptional reliability. Our robust service guarantees your platform's speed and performance, perfectly meeting the demands of modern e-commerce and online consumers.
- **Ensures Top Security** — In today's world of information leaks, cyber security is a top priority. ADN Diginet Cloud ensures your hosting, data, and experience are secure with SSL certificates, DDoS protection, spam filtering, IP deny, HotLink & directory protection, and free daily backups—keeping you safe and prepared for any emergency.

**"Grow Your Business With Web Hosting"** (12 features)
| Feature | Description |
|---|---|
| Unlimited Sub Domains ⚠️ (source typo "Sub Domainsh") | Create as many subdomains as you need for your business, allowing better organization and segmentation of your website. |
| Unlimited Bandwidth | Enjoy seamless website performance with no restrictions on data transfer, even during high traffic periods |
| Mail Management | Manage your business emails efficiently while keeping your inbox free of unwanted spam and ensuring secure communication. |
| MySQL Databases | Host multiple databases to support your dynamic website or applications, giving you flexibility and scalability |
| Host cPanel Control | Access an easy-to-use control panel for managing all aspects of your hosting, from email to website files. |
| Apps in 1-Click | Quickly set up popular applications like WordPress, Joomla, or e-commerce platforms with a single click. |
| IP Protection | Safeguard your website by blocking unauthorized access, preventing hotlinking, and securing your directories. |
| PHP Version | Run your website on a fast and reliable PHP 7.4 version, ensuring compatibility and better performance ⚠️ |
| DDoS Protection | Safeguard your website from Distributed Denial of Service (DDoS) attacks for uninterrupted access. |
| Free Daily Backups | Automatically back up your website daily to ensure data safety and quick restoration if needed |
| Free SSL Certification | Secure your website with free SSL certificates, boosting data encryption, trustworthiness, and customer confidence. |
| CloudFlare Security | Protect your website from cyber threats with advanced CloudFlare security features, including CDN and firewall |

**KEY SERVICES** — "Explore ADN Cloud Platform's Services for Secure Domains, Encrypted Connections, And Scalable Hosting"
- **Domain Registration** — Secure your ideal domain quickly and affordably. We offer a seamless registration process, multiple extensions, and expert support for renewals, transfers, and management. Establish your online presence with ease!
- **SSL Certificates** — Protect your website and build trust with our SSL certificates. We offer easy installation, strong encryption, and support for all major browsers. Secure data transmission and enhance credibility.
- **Cloud Hosting Solutions** — Unlock the power of fast, secure, and scalable cloud hosting with our advanced solutions. Enjoy high performance, flexible resources, and seamless scalability to meet your website's growing needs. With expert support, your website will run smoothly, no matter the demand.

---

## 6. Domain Registration page

- Hero: **"Search and Buy" / "Your Perfect Domain"** — "With the perfect domain extension, you will find the one that fits just right, With our domain checker, explore all available domains, from premium to standard options."
- **Buy a Domain from Us** — "Secure your perfect domain name today! Visit our trusted portal to find the right domain for you." → `https://portal.adndiginet.com/cart.php?a=add&domain=register`
- **Why Choose Us?** — Our domain registration service offers quick registration, including domain lookup and expiry checks. With affordable pricing, we provide cost-effective solutions for buying a website domain. Specializing in domain registration in Bangladesh, we offer seamless support for all your needs.
- **Complete Solution** — Grow your presence with ADN DigiNet's reliable hosting solutions. Our scalable hosting ensures performance, security, and flexibility, helping your website grow with your business.
- **Domain Transfer** — Transferring your domain to ADN DigiNet provides cost-effective solutions and great value. With our seamless process, you stay online without interruption. Enjoy easy management, keeping all your domain needs in one place for better control.
- **No TLD prices are published** ⚠️ — TLD pricing must come from WHMCS at runtime, never hard-coded.

Domain FAQ:
1. **How do I register a domain name?** — Choose a domain name, check availability, and follow the steps to purchase and register it.
2. **What is the cost of domain registration?** — Prices vary by domain extension. We offer affordable options for all budgets.
3. **Can I transfer my domain to your platform?** — Yes, you can transfer your domain easily using our simple transfer process.
4. **How can I check the expiry date of my domain?** — Use our domain expiry check tool to track your domain's registration and renewal status.
5. **Do you provide domain registration in Bangladesh?** — Yes, we offer domain registration in Bangladesh with local support for easy management.

---

## 7. SSL Certificates page

- Hero: **"Secure Your Website with" / "Trusted SSL Certificates"** — "SSL certificates authenticate a website's identity and encrypt the connection between the user's browser and the website, ensuring secure communication."
- **Secure Your Online Assets** — Simple, affordable, and accessible · World-class customer service · Super-fast loading time · $5,000-$1,750,000 warranty · 100% data safety · Free installation and configuration · SEO Compatible · Easy monthly billing · Best-in-class security solution
- Benefits:
  - **Increase Site Transaction Rates** — Installing EV certificates boosts transactions by displaying your company name in the address bar, enhancing trust and security.
  - **Eliminate Web Browser Security Warnings** — Browsers require SSL encryption on all pages to avoid warnings. Ensure your pages are protected
  - **Improve SEO Ranking** — SSL-enabled pages boost SEO performance as search engines prioritize secure sites over insecure ones.
  - **Maintain Compliance** — Protect sensitive data to meet compliance standards and avoid fines, penalties, and loss of privileges.
- Brands: **Sectigo SSL Certificate** — Sectigo SSL certificates provide trusted, affordable encryption to secure websites and protect data. · **Digicert SSL Certificate** — DigiCert SSL certificates provide enterprise-grade encryption and trusted security for websites and online transactions
- Types: **Standard SSL**, **EV SSL**, **Multi-Domain SSL**, **Wildcard SSL** (full descriptions on the source page; EV copy is duplicated there ⚠️).
- No SSL prices published (only the add-on "SSL Certificate (Yearly)" row).

---

## 8. Cloud FAQ (shared by all cloud pages)

Heading: "Frequently asked questions for Cloud Services"
1. **Which server to choose: Traditional or Cloud?** — ⚠️ Source answer is a copy-paste error: "Our virtual assistants excel in natural language understanding, problem-solving, and leveraging extensive knowledge to provide services we offer."
2. **What does "dedicated core" mean?** — A "dedicated core" refers to a physical CPU core reserved exclusively for your hosting needs, ensuring optimal performance and consistent reliability.
3. **Why is my website running slowly?** — Your website may run slowly due to high traffic, large file sizes, outdated software, or insufficient server resources. Optimizing these factors can improve speed.
4. **What add-ons do you offer?** — We offer a range of add-ons, including SSL certificates, additional storage, advanced security features, and backup solutions to enhance your hosting experience.
5. **What is a data center?** — A data center is a secure facility that houses servers and network equipment to store, manage, and deliver data for websites and applications.
6. **Where are your data center locations?** — Our data centers are strategically located across multiple regions to ensure high availability, low latency, and improved performance worldwide.

## 9. Contact & company

- Phones: **09610-770 555** (`tel:09610770555`) · **+8801777 770 555** (`tel:+8801777770555`)
- Email: **info@adndiginet.com**
- Registered Office: Red Crescent Concord Tower, 19th Floor, 17 Mohakhali C/A, Dhaka-1212.
- Corporate Office: Mohakhali Tower (8th Floor), 82, Mohakhali C/A, Bir Uttam AK Khandakar Road, Dhaka-1212
- Client portal / Login: `https://portal.adndiginet.com/`
- Company links: About `/about-company` · Terms `/terms-and-conditions` · Refund `/return-and-refund-policy` · Privacy `/privacy-policy` · FAQ & Help `/faq-and-help` (all on adndiginet.com)
- Social: facebook.com/ADNdiginet · linkedin.com/company/adndiginet · YouTube · pinterest.com/adndiginetltd

---

## 10. Open questions for ADN (decide before launch)

| # | Issue | Design default until answered |
|---|---|---|
| 1 | Hosting Enterprise has a label but no plan/price | Show as "Custom" card: no price, CTA **Contact Sales** |
| 2 | FAQ #1 answer is wrong text | Hide Q1 until ADN supplies an answer (do **not** write one) |
| 3 | "Attracta" vs "Attract" SEO Tools | Display "Attracta" (the real product name) — confirm |
| 4 | Typos "Sub Domainsh", "Cloud Sloutions" | Correct spelling only; no meaning change |
| 5 | PHP 7.4 (end-of-life) advertised | Keep text as published; recommend ADN update |
| 6 | Dedicated 128 GB = 50 cores | Keep as published; confirm |
| 7 | Dedicated plan WHMCS pids | Needed for CTAs |
| 8 | "Global Data Centers" — no locations published | Use the phrase only; no map or city list |
| 9 | Domain TLD list & prices | Fetched from WHMCS at runtime |
