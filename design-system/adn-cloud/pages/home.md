# ADN Cloud — Homepage Design Spec

> Overrides MASTER only where stated. Copy in "quotes" is final; anything marked **[src]** must be pulled verbatim from `SOURCE-CONTENT.md` (single data file, e.g. `lib/content/plans.ts`).
> Canvases: **1440** (primary), **1280** (identical layout, narrower margins), **390** (mobile, designed separately).

## Page map & background rhythm

| # | Section | Anchor | Background |
|---|---|---|---|
| 0 | Header (sticky) | — | white / transparent over hero |
| 1 | Hero + Domain checker | `#top`, `#domain-search` | **dark** (`hero-dark`) → checker panel overlaps into white |
| 2 | Trust strip | — | white |
| 3 | Cloud Hosting intro | `#cloud-hosting` | white |
| 4 | Hosting plans | `#pricing` | mint |
| 5 | Cloud VPS: Shared vs Dedicated | `#vps` | white |
| 6 | Key features (bento) | `#features` | mint |
| 7 | Why ADN Cloud | — | white |
| 8 | Add-ons | `#addons` | white (bordered table) |
| 9 | Domain registration | `#domains` | mint |
| 10 | SSL certificates | `#ssl` | white |
| 11 | Security | `#security` | **dark** (`teal-900` + node grid) |
| 12 | How it works | — | white |
| 13 | FAQ | `#faq` | mint |
| 14 | Final CTA | `#contact` | white with **dark** inset panel |
| 15 | Footer | — | `teal-900` → black |

Dark bands: 1, 11, 14. None are adjacent ✅.

---

## 0. Header

**Desktop (1440/1280), height 72px, sticky**
```
┌──────────────────────────────────────────────────────────────────────────────┐
│ [ADN Cloud ◆]   Cloud Hosting  VPS  Domains  SSL  Features  Pricing  FAQ     │
│                                                    Login   [ Get Started → ] │
└──────────────────────────────────────────────────────────────────────────────┘
```
- **Logo:** ADN mark (`logo-green` / `logo-grey`) plus the wordmark "ADN **Cloud**" (Poppins 600, "Cloud" in `brand-green-strong`). Small caption "by ADN DigiNet" in 11px `muted-foreground`, desktop only.
- **Nav:** `NavigationMenu`, plain anchor links (no mega-menus; the site is a single product). Active section gets a 2px `brand-green` underline (scroll-spy).
- **Login:** tertiary button → `https://portal.adndiginet.com/`. **Get Started:** primary `sm` → `#pricing`.
- **Over the hero:** transparent background, white text, primary button in the dark variant. **After 24px of scroll:** white with 85% opacity + `backdrop-blur-md` (the only blur on the site), bottom hairline, dark text. Transition 220ms.

**Mobile (390), height 64px**
```
┌────────────────────────────────────┐
│ [ADN Cloud ◆]                [ ☰ ] │
└────────────────────────────────────┘
```
- `Menu` icon button (44×44, `aria-label="Open menu"`) opens a full-height `Sheet` from the right:
  - Nav links as 56px rows with chevrons, hairline separators.
  - Bottom-pinned: **Get Started** (primary, full width) + **Login** (secondary, full width), then `09610-770 555` as a tel link.
  - Sheet closes on link tap and restores focus to the trigger.

---

## 1. Hero + Domain checker

**Desktop**
```
┌──────────────────────────── hero-dark (teal→black) ──────────────────────────┐
│                                                                              │
│  ● RELIABLE, SECURE, AND SCALABLE   (eyebrow, brand-green)                   │
│                                                     ┌──────────────────────┐ │
│  Reliable Cloud Infrastructure                      │  isometric line art  │ │
│  for Your Business                                  │  3 server racks ──●  │ │
│                                                     │  cloud node ●──●──●  │ │
│  Fast, secure and scalable hosting built to power   │  pulsing data links  │ │
│  websites, applications and growing businesses.     └──────────────────────┘ │
│                                                                              │
│  [ Get Started → ]  [ Explore Plans ]                                        │
│  ✓ Zero set-up fees   ✓ 99.9% uptime by SLA   ✓ Local support                │
│                                                                              │
│  ┌──────────────── Domain checker panel (white, r-24, level 1) ───────────┐  │
└──┤ Find Your Perfect Domain                                               ├──┘
   │ ┌─────────────────────────────────────┬────────┬──────────────────┐   │
   │ │ 🔍 yourdomain                        │ .com ▾ │ [ Search Domain ] │   │
   │ └─────────────────────────────────────┴────────┴──────────────────┘   │
   │ Popular: (.com) (.net) (.org) (.com.bd) (.bd) …  ← chips from WHMCS   │
   │ ── result area (reserved 64px) ──                                     │
   └───────────────────────────────────────────────────────────────────────┘
```
- **Grid:** copy spans columns 1–6, visual spans 7–12. Hero min-height 640px; the panel overlaps the next section by 96px (negative margin).
- **Headline** (`text-display`): "Reliable Cloud Infrastructure for Your Business". **Lead** (`text-body-lg`, white/78): "Fast, secure and scalable hosting built to power websites, applications and growing businesses."
- **Eyebrow** "Reliable, Secure, and Scalable" **[src]**.
- **CTAs:** Get Started (primary-dark, `lg`) → `#pricing`; Explore Plans (secondary-dark, `lg`) → `#pricing` with the Cloud VPS tab.
- **Proof row** (14px, `brand-green` `Check` icons): "Zero Set-up Fees", "99.9% Uptime Guarantee by SLA", "Expert Support Team". All three are **[src]** claims.
- **Visual:** custom SVG, not a photo. Isometric line drawing (1.5px strokes, `brand-green` at 90% / `white` at 30%) of 3 racks connected to a cloud node; LED dots blink in sequence; 2–3 links carry a moving dash. Static under reduced motion. Aspect ratio 1:1, reserved space.

### Domain checker (reusable component, also used in §9)
**Fields**
- Visually hidden label "Domain name". Input placeholder `yourdomain`, `inputmode="url"`, `autocapitalize="none"`, `spellcheck=false`.
- `Select` for the TLD, fed from WHMCS `GetTLDPricing`. Before load it shows a skeleton chip and defaults to `.com`. If the user types a full name (`shop.com.bd`), the TLD is parsed out and the select is set to match.
- **Search Domain** primary button.
- **Popular TLD chips:** clicking a chip sets the select. Prices are shown in chips **only if** WHMCS returns them, otherwise names only (no invented prices).

**States** (result area has a fixed min-height to avoid CLS; `aria-live="polite"`)
| State | Visual | Copy | Action |
|---|---|---|---|
| Idle | Helper text, `muted-foreground` | "Search for a name — we'll check availability instantly." | — |
| Loading | Button: spinner + "Checking…", disabled; result area shows a 1-line skeleton shimmer | — | — |
| **Available** | `success-tint` row, `CircleCheck` in `primary`, domain bolded | "✓ **yourdomain.com** is available" + price/yr if API returns it | **Register Now** (primary) → `portal…/cart.php?a=add&domain=register&query=yourdomain.com` |
| **Unavailable** | `danger-tint` row, `CircleX` in `danger` | "× **yourdomain.com** is already registered" | **Try Another Domain** (secondary; clears and focuses input) + tertiary "Transfer this domain" if it's yours |
| Validation error | Input `danger` border, message below input, `role="alert"` | Empty: "Enter a domain name to search." · Invalid chars: "Use letters, numbers and hyphens only (no spaces)." · Too short/long: "Domain names must be 1–63 characters." | Fix → error clears on input |
| Service error | Neutral row, `CircleAlert` | "We couldn't check availability right now. Please try again, or search on our portal." | **Retry** + link to `portal…/cart.php?a=add&domain=register` |

Integration note (design contract): the UI calls our own route (`/api/domain/check?sld=&tld=`), which proxies WHMCS `DomainWhois`. **The UI never fabricates a result.** Validate on submit and blur, not on every keystroke.

**Mobile (390)**
```
┌─── hero-dark ──────────────────────┐
│ ● RELIABLE, SECURE, AND SCALABLE   │
│ Reliable Cloud                     │
│ Infrastructure for                 │
│ Your Business        (36/44)       │
│ Fast, secure and scalable …        │
│ [ Get Started →        ] (full w)  │
│ [ Explore Plans        ] (full w)  │
│ ✓ Zero set-up fees                 │
│ ✓ 99.9% uptime by SLA              │
│   ┌ compact visual 240px tall ┐    │
│   └───────────────────────────┘    │
│ ┌── checker panel (r-20) ───────┐  │
└─┤ Find Your Perfect Domain      ├──┘
  │ [ yourdomain           ]      │
  │ [ .com ▾ ] [ Search Domain ]  │
  │ ← (.com)(.net)(.org)(.bd) →   │  chips scroll inside the panel only
  │ result area                   │
  └───────────────────────────────┘
```
- The visual moves below the CTAs and is simplified (one rack + cloud).
- The input gets its own row; the TLD select (40%) and button (60%) share the second row. All are 48px tall.

---

## 2. Trust strip

Desktop: one row of 5 items, separated by 1px vertical hairlines, no cards. Each item: 24px icon in `primary` + label (Poppins 600, 15px) + 1-line caption (13px muted).

| Icon | Label | Caption (sourced) |
|---|---|---|
| `Activity` | 99.9% Uptime | "Guarantee by SLA" |
| `ShieldCheck` | Secure Infrastructure | "DDoS protection & free SSL" |
| `TrendingUp` | Scalable Resources | "Expand storage in minutes" |
| `Headset` | Expert Support | "Top-tier expert support team" |
| `Globe2` | Global Data Centers | "Strategically located" |

Mobile: 2-column grid (the 5th item spans both columns, centred), 16px padding, hairline grid lines.

---

## 3. Cloud Hosting intro: "Hosting That Grows With Your Business"

Desktop layout is asymmetric, using a 5/7 split:
- **Left (5 cols, sticky on scroll):** eyebrow "Cloud Hosting Solutions", H2 "Hosting That Grows With Your Business", lead **[src]** "Unlock the power of fast, secure, and scalable cloud hosting…", tertiary link "See hosting plans →".
- **Right (7 cols):** 2×2 feature cards (level 0, white, 1px border):
  1. `Zap` **Fast & Strong**: 99.9% uptime, platform speed **[src: Key Features]**
  2. `TrendingUp` **Scalable Resources**: "Storage expansion takes minutes with zero data loss." **[src]**
  3. `ShieldCheck` **Ensures Top Security**: SSL, DDoS, spam filtering, IP deny, backups **[src]**
  4. `LayoutDashboard` **Easily Manageable**: "Without Technical Knowledge" with CloudEasy and cPanel from a single dashboard **[src]**

  Each card gives a 2-line summary of the source copy; full text is in §6/§7.

Mobile: stacked; header first, then cards as a 1-column list with the icon on the left and text on the right (a compact row style instead of tall cards).

---

## 4. Hosting plans: "Choose the Right Hosting for Your Needs"

**Header** (centred here, the one centred block on the page): eyebrow "Pricing", H2, sub "Transparent pricing in BDT. No set-up fees."
**Primary toggle** (`Tabs`, pill track): **Web Hosting | Cloud VPS**.
Within Cloud VPS, a secondary underline-style toggle: **Shared | Dedicated** (default Shared).

### 4a. Web Hosting: 3 plans + Enterprise
```
┌─ Hosting Basic ─┐ ┌═ Hosting Standard ═┐ ┌─ Hosting Business ─┐ ┌─ Hosting Enterprise ─┐
│ For first sites │ ║ [★ Popular]        ║ │ For growing teams  │ │ [Custom]             │
│ HardDrive 2GB   │ ║ 5 GB SSD Storage   ║ │ 10 GB SSD Storage  │ │ Tailored resources   │
│ ৳2,300 /Year    │ ║ ৳4,000 /Year       ║ │ ৳6,400 /Year       │ │ for large workloads  │
│ [Get Started]   │ ║ [Get Started] (pri)║ │ [Get Started]      │ │ [Contact Sales]      │
│ ─ What's incl.  │ ║ ─ What's included  ║ │ ─ What's included  │ │ ─ Talk to us about…  │
│ ✓ 512 MB VMem   │ ║ ✓ 1 GB VMem …      ║ │ ✓ …                │ │ 09610-770 555        │
└─────────────────┘ └════════════════════┘ └────────────────────┘ └──────────────────────┘
```
- 4 columns at 1440/1280. Enterprise is visually quieter: mint background, no price, "Custom" neutral badge. ⚠️ It stays this way until ADN publishes a plan (SOURCE §10.1).
- **Card anatomy:**
  1. Plan name (H3).
  2. Short description, 1 line. These are *designer-proposed microcopy, marked for ADN approval*: Basic "For personal sites and first projects", Standard "For small business websites", Business "For busy sites that need more room".
  3. Hero spec (storage, with `HardDrive` icon).
  4. Price: `text-price` + "/Year" in 16px muted.
  5. CTA, full width: secondary on normal cards, primary on the Popular card.
  6. "What's included" list with `Check` icons, 14px, 8px row gap, **[src]** verbatim per plan.
- CTA links are the WHMCS `pid` URLs **[src]**.
- **Popular** = Hosting Standard **[src]**, which gets the Popular card treatment from MASTER §6.

### 4b. Cloud VPS — Shared (5 plans)
Desktop: 5 compact cards in one row (1200/5 ≈ 222px each). Card anatomy is a datasheet:
```
┌ Shared 2 GB ─────────┐
│ Small Business  [★]  │  ← tier name as subtitle [src]
│ ৳2,619 /monthly      │
│ ──────────────────── │
│ MemoryStick RAM   2GB│
│ Cpu  Shared CPU     1│
│ HardDrive Storage 50GB│
│ ArrowDownUp BW    2TB│
│ [ Get Started ]      │
└──────────────────────┘
```
- Spec rows: label left (muted), value right (Poppins 600, tabular), hairline between rows. `Tooltip` on the "Shared CPU" label: "vCPU shared with other virtual servers on the host" (designer microcopy, ADN to approve).
- **Popular** = Shared 2 GB **[src]**. Tier names are Basic / Small Business / Pro / **Prime** / **Advanced** **[src]**.

### 4c. Cloud VPS — Dedicated (7 plans)
Seven cards don't fit in one row, so the design shows a featured row plus a full table:
- **Featured row:** the first 4 plans (4GB Basic, **8GB Standard ★ Popular**, 16GB Advanced, 32GB Pro) as datasheet cards with "Processor Core" instead of "Shared CPU".
- **"Need more power?" table** directly below, listing all 7 plans so nothing is hidden:

| Plan | RAM | Processor Core | Storage | Bandwidth | Price | |
|---|---|---|---|---|---|---|
| Dedicated 64 GB · Enterprise | 64GB | 32 | 1280GB | 8TB | ৳1,12,579 /monthly | [Get Started] |
| … 96 GB Elite, 128 GB Ultimate | | | | | | |

  (Table rows for 4/8/16/32 GB are included too and are collapsed behind "Show all 7 plans" on desktop.)
- Footnote under all VPS tabs: "Prices in BDT, billed monthly. Add-ons can be added from the cart after choosing a package." **[src paraphrase of the add-on note]**

### Mobile pricing (390)
- Toggle tabs are full width and sticky under the header while the pricing section is in view.
- **Plans render as stacked cards, not a carousel** (vertical scroll per the "no horizontal swipe on main content" rule). Popular plan is placed **first**, with its badge.
- Each card is collapsed by default, showing name, tier, price, hero specs (RAM/CPU/Storage on one line: "2GB · 1 CPU · 50GB") and CTA. "What's included" is an inline `Accordion` (`ChevronDown`).
- Dedicated table → becomes the same stacked cards; a "Compare all plans" link opens a horizontally scrollable table inside a `Sheet` (sticky first column).

---

## 5. Cloud VPS: Shared vs Dedicated

H2 "Cloud VPS: Shared or Dedicated?" Sub: "Two ways to run your own virtual server. Here's how to choose."

**Desktop:** two equal panels side by side, each with a simple diagram on top.
```
┌──────── Cloud VPS — Shared ────────┐ ┌────── Cloud VPS — Dedicated ───────┐
│  [diagram: one host box, 4 VPS     │ │  [diagram: one host box, your VPS  │
│   tiles sharing a CPU bar]         │ │   with its own locked cores ■■■■]   │
│                                    │ │                                    │
│  "Shared Hosting offers flexible,  │ │  "Cloud VPS Dedicated offers high- │
│   cost-effective solutions…" [src] │ │   performance resources, full      │
│                                    │ │   control, and unmatched           │
│  → Cost-effective                  │ │   scalability…" [src]              │
│  → Flexible                        │ │  → More resources                  │
│  → Suitable for growing websites   │ │  → Greater control                 │
│    & businesses                    │ │  → High-performance workloads      │
│  From ৳1,255 /monthly              │ │  From ৳6,383 /monthly              │
│  [ View Shared plans ]             │ │  [ View Dedicated plans ]          │
└────────────────────────────────────┘ └────────────────────────────────────┘
       Plain-language helper row: "Not sure? Start with Shared — you can move up as you grow." (ADN to approve)
```
- Diagrams are SVG with labels. Shared CPU is drawn as one bar split among tiles; dedicated cores are drawn as solid blocks marked "yours". The "dedicated core" definition comes from FAQ #2 **[src]** and is shown as a caption.
- "From" prices are the lowest plan in each set **[src]**.
- Buttons switch §4 to the matching tab and scroll there.
- Mobile: panels stack, with diagrams scaled to 100% width.

---

## 6. Key Features: bento grid

H2 "Everything You Need, Built In" · eyebrow "Grow Your Business With Web Hosting" **[src]**.
All 12 features are **[src]** with their verbatim descriptions.

**Desktop: 4-column bento, 3 rows, mixed sizes**
```
┌─────────────────────────┬────────────┬────────────┐
│ ★ cPanel Control (2×1)  │ Unlimited  │ Unlimited  │
│ large: mini cPanel-like │ Subdomains │ Bandwidth  │
│ illustration            │            │            │
├────────────┬────────────┼────────────┴────────────┤
│ Mail Mgmt  │ MySQL DBs  │ ★ Apps in 1-Click (2×1) │
│            │            │ WordPress/Joomla chips  │
├────────────┼────────────┼────────────┬────────────┤
│ ★ Free Daily Backups    │ PHP Version│ Free SSL   │
│ (2×1) timeline graphic  │            │            │
└─────────────────────────┴────────────┴────────────┘
 + DDoS, IP Protection, CloudFlare are grouped as one strip that links to Security (§11)
```
- Large tiles (★) are white with a level-0 border, and carry an illustrative element: a cPanel tile mock, an app chip list (WordPress, Joomla, e-commerce, all named in the source), and a 7-day backup timeline.
- Small tiles are flat on mint (no border): icon chip + title + 2-line description, clamped with "more" in a `Tooltip`.
- The three security features appear here as a compact linked strip "Protected by DDoS Protection · IP Protection · CloudFlare Security → See security", so they aren't duplicated in full.
- Mobile: 1 column. Large tiles come first at full width; small tiles become a 2-column grid with icon + title only, and tapping a tile expands its description inline.

---

## 7. Why ADN Cloud

H2 "Why Businesses Choose ADN Cloud". Layout is a **benefit list + proof panel** (not cards):
- **Left (7 cols):** 2-column numbered list, each item with an icon, title and the source description:
  `BadgePercent` Zero Set-up Fees · `Boxes` Ubuntu, CentOS, Debian & more · `Maximize2` Easy resource expansion ("Storage expansion takes minutes with zero data loss.") · `HandCoins` Affordable Pricing for Custom Solutions · `Headset` Expert Support Team · `Globe2` Global Data Centers · `MousePointerClick` Easy management (CloudEasy + cPanel) · `Zap` Fast performance (99.9% uptime) · `ShieldCheck` Security
- **Right (5 cols):** a dark teal "at a glance" panel:
  - `৳0` set-up fees
  - `99.9%` uptime by SLA
  - `3+` OS families (Ubuntu · CentOS · Debian). "etc." in the source means "3+" is safe; don't claim more.
  - `24/7`: ⚠️ **not stated in the source, so do not use**. Use "Local support in Bangladesh" instead, sourced from the domain page ("local support").

  The panel finishes with a CTA "Talk to an expert" → `#contact`.
- Mobile: the panel comes first (as a compact 2×2 stat grid), then the list in 1 column.

---

## 8. Add-ons

H2 "Power-Ups for Your Server" · sub **[src]** "Boost Your Experience With … Paid Add-Ons".
`Tabs` (underline style): **Shared add-ons | Dedicated add-ons**. These sync with the §4 VPS sub-tab when the user arrives from there.

| Item | Price per Month (Items can be added from the cart) |
|---|---|
| `HardDrive` Extra Storage- 10GB (Monthly) | Shared: **Call for Updated Price** · Dedicated: **৳156** |
| … (7 rows, exact names & values **[src]**) | |

- The table sits in a bordered wrapper (radius 16). Prices are right-aligned and tabular. "Call for Updated Price" is shown in `primary` as a **tel: link** to 09610-770 555 (wording unchanged).
- Above the table: an info row with an `Info` icon and the source note "To add these items, please first select a package from the options above, and then proceed to add the desired items from your cart."
- Mobile: no horizontal scroll needed. Each row becomes a 2-line list item (name on top, price below, right-aligned) with hairline separators.

---

## 9. Domain registration: "Your Domain. Your Identity."

Desktop 6/6 split:
- **Left:** eyebrow "Domain Registration", H2, lead **[src]** "Secure your ideal domain quickly and affordably… renewals, transfers, and management." Then three service rows:
  - `Search` **Domain registration**: "quick registration, including domain lookup and expiry checks" **[src]**
  - `ArrowLeftRight` **Domain transfer**: "stay online without interruption… all your domain needs in one place" **[src]**
  - `RefreshCw` **Domain renewal**: "expert support for renewals… and management" **[src]**
  - Badge row: "Domain registration in Bangladesh, with local support" **[src]**.
- **Right:** mint panel with a **Popular TLDs** grid (TLD in a large Poppins 600 tile; price shown only from WHMCS, otherwise "See price"). Primary CTA **"Search your domain"** scrolls to `#domain-search` and focuses the input. Secondary CTA "Transfer a domain" → portal.
- Mobile: stacked; TLD grid becomes 3 columns of chips; CTAs full width.

---

## 10. SSL Certificates

Desktop 5/7, mirrored (visual on the left):
- **Left visual:** large `LockKeyhole` inside a browser-bar illustration showing `🔒 https://yourbusiness.com`, drawn with the Lucide lock (no emoji) and a "Secured" green pill. Sectigo and DigiCert are shown as **text labels** (no third-party logos unless ADN has rights).
- **Right:** H2 "Trusted SSL Certificates" **[src]**, lead **[src]**. 5 highlights in a 2-column check list:
  Strong encryption · Secure data transmission · Browser compatibility ("support for all major browsers") · Easy installation ("Free installation and configuration") · Increased customer trust. All are sourced.
  Certificate type chips: Standard SSL · EV SSL · Multi-Domain SSL · Wildcard SSL **[src]**.
- CTA: **Explore SSL Certificates** (primary) → SSL page.
- Mobile: visual shrinks to 200px tall above the text.

---

## 11. Security: dark band

`teal-900` background + node-grid pattern (8% opacity) + soft radial `brand-green` glow at top-left (12% opacity, the only glow on the site).

- Eyebrow "Ensures Top Security", H2 (white) "Security at Every Layer", lead **[src]** "In today's world of information leaks, cyber security is a top priority…"
- **Layered diagram (desktop):** three concentric rounded rectangles (Edge → Server → Data), with feature chips placed on their layer:
  - **Edge:** CloudFlare Security (CDN & firewall) · DDoS Protection
  - **Server:** Firewall (Imunify360) · IP Protection (IP deny) · Hotlink Protection · Directory Protection
  - **Data:** SSL · Free Daily Backups
- Each chip: `teal-800` card, `brand-green` icon, white title, white/70 one-liner from the source.
- Mobile: the diagram becomes a vertical "layer stack". Three labelled groups (Edge / Server / Data), each a list of chips, joined by a 2px `brand-green` vertical line.

---

## 12. How it works

H2 "Up and Running in Three Steps".
| Step | Title | Body |
|---|---|---|
| 01 | Choose Your Service | Pick web hosting, Cloud VPS, a domain or SSL. |
| 02 | Configure Your Resources | Select your plan, OS and add-ons in the cart. |
| 03 | Launch & Manage | Go live and manage everything from cPanel and the client portal. |

The body copy is designer microcopy based on source facts (cart add-ons, cPanel, portal). ADN to approve.
- **Desktop:** horizontal timeline. Large outlined numerals `01/02/03` (Poppins 700, 56px, `mint-tint` fill with `primary` stroke), joined by a 2px line whose segments fill `brand-green` as the section scrolls into view.
- **Mobile:** vertical timeline; the line sits on the left and the numerals are 40px.

---

## 13. FAQ

Two columns on desktop: left (4 cols) has H2 "Frequently Asked Questions", sub, and a "Still have questions? Call 09610-770 555" card; right (8 cols) has the `Accordion`.
- **Group tabs:** "Cloud & Hosting" (source Cloud FAQ) | "Domains" (source Domain FAQ). Pill tabs, small.
- **Content:** verbatim **[src]**. ⚠️ Cloud Q1 "Which server to choose: Traditional or Cloud?" is **hidden** until ADN supplies the correct answer (the source answer is a copy-paste error).
- Mobile: header, then tabs, then accordion. The contact card moves below the accordion.

---

## 14. Final CTA

A white section holding an inset dark panel (`hero-dark`, radius 24, node grid):
```
┌──────────────────────────────────────────────────────────────────────┐
│ Ready to Power Your Business?                     │ ☎ 09610-770 555   │
│ Get reliable cloud infrastructure with ADN Cloud. │ ☎ +8801777 770 555│
│ [ Get Started → ]  [ Contact Sales ]              │ ✉ info@adndiginet │
└──────────────────────────────────────────────────────────────────────┘
```
- Contacts are `tel:` and `mailto:` links with 20px Lucide icons (`Phone`, `Smartphone`, `Mail`).
- Contact Sales → `tel:09610770555` on mobile; on desktop it links to `https://adndiginet.com/contact-us` (or a later `Dialog` form).
- Mobile: stacked; buttons full width; the contact list sits below with 48px rows.

---

## 15. Footer

`teal-900` with a gradient to black at the bottom. Text is white/78 and headings use `border-strong` #8C9BAA (≈4.9:1 on teal ✅, matching the live site).

**Desktop:** 6-column grid.
| Col | Content |
|---|---|
| 1–2 | ADN Cloud logo (white), description "Reliable, secure and scalable cloud hosting by ADN DigiNet, built for businesses in Bangladesh.", social icons (Facebook, LinkedIn, YouTube, Pinterest) |
| 3 | **Cloud**: Cloud Hosting · Cloud VPS · Dedicated VPS · Add-ons |
| 4 | **Services**: Domain Registration · SSL Certificates · Web Hosting |
| 5 | **Support**: FAQ · Contact · Support (→ FAQ & Help) |
| 6 | **Company**: ADN DigiNet · About · Terms & Conditions |

The second row is an address band in 3 columns: Registered Office · Corporate Office · Contact (both phones + email), all **[src]** verbatim.
The bottom bar has "© 2026 ADN DigiNet" on the left and Privacy · Refund Policy · Terms on the right.

Mobile: logo and description first, then the 4 link groups as an `Accordion` (collapsed), then the addresses stacked and the bottom bar centred.

---

## Motion plan (homepage)

| Element | Motion |
|---|---|
| Hero copy | Fades up once on load, stagger 60ms (eyebrow → H1 → lead → CTAs) |
| Hero visual | Looping link pulse (8s), LED blink; static under reduced motion |
| Checker result | Height reserved; result fades + slides in by 8px over 360ms |
| Pricing tabs | `layoutId` pill slide 220ms; cards crossfade and stagger 40ms |
| Bento / features | Reveal once on scroll, stagger 40ms |
| Security layers | Rings draw in (opacity + scale .98→1), once |
| How-it-works line | Fills progressively with scroll (transform `scaleX`) |
| Everything else | Static. Hover only. |

## Pre-delivery checklist (from the skill)
- [ ] All prices/specs render from the data file; diffed against `SOURCE-CONTENT.md`
- [ ] No `#0CC56A` text on light backgrounds
- [ ] Every interactive target ≥44px; header button hit areas checked
- [ ] Domain checker: every state reachable, announced by `aria-live`, no fabricated results
- [ ] 390px: no horizontal page scroll; tables scroll only inside wrappers
- [ ] Focus visible everywhere; sticky header doesn't obscure focus
- [ ] Reduced motion verified
- [ ] Open questions in SOURCE §10 resolved or defaults applied
