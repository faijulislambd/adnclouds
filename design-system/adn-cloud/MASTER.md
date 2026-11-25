# ADN Cloud — Design System (MASTER)

> Global source of truth for the ADN Cloud product website. Page files in `pages/` override this file only where they say so.
> Content and pricing come from `SOURCE-CONTENT.md`, never from this file.
> Method: ui-ux-pro-max skill. Matched product profile **"B2B Service"**: *Accessible & Ethical + Minimalism / Swiss Style*, secondary *Bento Grid*, pattern *Feature-Rich Showcase + Pricing-Focused*, "credibility essential". The brand palette is taken from the live adndiginet.com (computed styles, 2026-11-25).

---

## 1. Design direction: "Structured Trust"

ADN Cloud should read as **calm, engineered and accountable**: a Bangladeshi infrastructure company that publishes its prices and stands behind them.

| Do | Don't |
|---|---|
| Swiss-style grid, generous whitespace, strong left-aligned type | Centred-everything startup layout |
| Deep ADN teal bands for emphasis (hero, security, final CTA) | Neon, cyberpunk glows, purple gradients |
| Flat surfaces, 1px borders, *one* restrained shadow level | Glassmorphism stacks, blur on every card |
| Precise line illustrations (racks, nodes, links) in brand greens | Stock photos, 3D blobs, emoji |
| Numbers as heroes (prices, RAM, TB) set in tabular figures | Hiding prices behind "Contact us" |
| Mint-tinted section backgrounds to separate rhythm | A different card style in every section |

**Signature motifs** (what makes it *ADN* and not AWS/DO/Hostinger):
1. **Teal-to-black radial hero** — the existing ADN hero treatment (`hero-dark`), kept.
2. **Green "signal line"**: a 2px `brand-green` rule (or dot + line) marks the active plan, the active tab and section eyebrows. It is used everywhere instead of coloured blocks.
3. **Spec rows**: plan specs shown as label/value rows separated by hairlines, like a datasheet.
4. **Node-grid pattern**: a faint 24px dot grid with occasional connected nodes, used only on dark teal bands at ≤8% opacity.

---

## 2. Color tokens

Already defined in `app/globals.css`. **Use only these semantic tokens in components; no raw hex.**

### Brand
| Token | Hex | Use |
|---|---|---|
| `brand-green-strong` (`primary`) | `#007E40` | Primary buttons, links, active states on light backgrounds |
| `brand-green-hover` | `#006A36` | Primary hover/pressed |
| `brand-green` | `#0CC56A` | Accent **on dark only**: icons, signal lines, badges on teal, primary button on dark bands |
| `logo-green` | `#01974D` | Logo only |
| `logo-grey` | `#4D4D4F` | Logo only |
| `teal-900` | `#003940` | Dark bands, headings on mint, footer |
| `teal-800` | `#004050` | Raised surfaces on dark bands |

### Neutrals & surfaces
| Token | Hex | Use |
|---|---|---|
| `surface` / `background` | `#FFFFFF` | Default page |
| `surface-mint` (`muted`, `secondary`) | `#F2F9F6` | Alternate section background, input fills, secondary buttons |
| `mint-tint` (`accent`) | `#CBE7D9` | Selected tab pill, hover on secondary |
| `success-tint` | `#E3F4EC` | Domain "available" result background |
| `ink` | `#171717` | Headings |
| `ink-body` | `#374151` | Body text |
| `muted-foreground` | `#5B6B7A` | Captions, helper text |
| `border` | `#E7E7E7` | Card borders, hairlines |
| `border-strong` | `#8C9BAA` | Input borders on hover; decorative text **on dark only** |
| `danger` / `danger-tint` | `#B42318` / `#FDECEA` | Errors, "unavailable" result |

### Contrast checks (WCAG 2.2 AA)
| Pair | Ratio | Verdict |
|---|---|---|
| White on `#007E40` (primary button) | ≈5.2:1 | ✅ text |
| `#007E40` on white (links) | ≈5.2:1 | ✅ text |
| `#0CC56A` on white | ≈2.3:1 | ❌ **never for text/icons on light**; decorative fills only |
| `#0CC56A` on `#003940` | ≈5.5:1 | ✅ accent text on dark |
| `#003940` text on `#0CC56A` (primary button on dark) | ≈5.5:1 | ✅ |
| White on `#003940` | ≈12:1 | ✅ |
| `#374151` on white / on `#F2F9F6` | ≈10:1 / ≈9.4:1 | ✅ |
| `#5B6B7A` on white | ≈5.5:1 | ✅ captions |
| `#8C9BAA` on white | ≈2.8:1 | ❌ borders only on light; ✅ on `#003940` (≈4.9:1) |

**Rule:** state is never shown by colour alone. Available/unavailable/error always carry an icon and text.

### Dark bands (hero, security, final CTA)
`hero-dark` = `radial-gradient(ellipse at 50% 30%, #003940 0%, #000000 75%)`. Text is white, body is `rgb(255 255 255 / .78)`, accent is `brand-green`, and cards use `teal-800` with a `rgb(255 255 255 / .10)` border.
**Maximum 3 dark bands per page**, never adjacent.

---

## 3. Typography

Fonts (already loaded via `next/font`): **Poppins** for display, headings, buttons and nav (matches adndiginet.com); **Inter** for body, tables and forms. Use `font-display: swap`. Prices and specs use `font-variant-numeric: tabular-nums`.

| Role | Utility | Mobile (390) | Desktop (≥768) | Weight | Font |
|---|---|---|---|---|---|
| Display (hero only) | `text-display` | 36/44 | 56/64 | 700 | Poppins |
| H1 | `text-h1` | 32/40 | 44/52 | 700 | Poppins |
| H2 (section titles) | `text-h2` | 28/36 | 36/44 | 600 | Poppins |
| H3 (card titles) | `text-h3` | 20/28 | 24/32 | 600 | Poppins |
| Price | `text-price` | 32/40 | 40/44 | 700 | Poppins, tabular |
| Eyebrow | `text-eyebrow` | 13/16, +0.08em, uppercase | same | 600 | Poppins |
| Body large (lead) | `text-body-lg` | 18/28 | 18/28 | 400 | Inter |
| Body | `text-body` | 16/26 | 16/26 | 400 | Inter |
| Small | `text-body-sm` | 14/20 | 14/20 | 400 | Inter |
| Label (buttons, tabs) | `text-label` | 15/20 | 15/20 | 600 | Poppins |
| Caption | `text-caption` | 12/16 | 12/16 | 500 | Inter |

Rules: body ≥16px; max line length 68ch for paragraphs (`max-w-prose`); headings use `text-wrap: balance`; no letter-spacing on body; nothing smaller than 12px.

---

## 4. Spacing, grid, layout

- **Base unit 4px.** Scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- **Container:** `container-site` = max 1200px; gutters 20px (mobile) / 24px (≥768).
  - 1440 design: 1200 content + 120 margins. 1280: 1200 + 40 margins. Both render the same layout.
- **Grid:** 12 columns, 24px gap (desktop); 4 columns, 16px gap (mobile).
- **Section rhythm:** `section-pad` = 64px mobile / 96px desktop. Section header to content gap: 48px desktop / 32px mobile.
- **Breakpoints:** 390 (base) · `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 · 1440 (reference canvas).
- **Background rhythm** (avoids "everything is a floating card"): white → mint → white → dark → … Sections sit flat on their background, and cards are used only for discrete, comparable items (plans, features, FAQ).

---

## 5. Radius, elevation, borders

| Token | Value | Use |
|---|---|---|
| `radius-md` | 8px | Inputs, small buttons, badges |
| `radius-lg` | 12px | Buttons, tabs, table wrappers |
| `radius-xl` | 16px | Cards |
| `radius-3xl` | 24px | Hero domain-checker panel, large feature tiles, dark CTA panel |
| Pills | 9999px | Badges, TLD chips, tab pill track |

Elevation uses **two levels only**:
- **Level 0:** 1px `border`, no shadow (default cards).
- **Level 1:** `shadow-raised` (`0 12px 32px -12px rgb(0 57 64/.18), 0 2px 6px rgb(0 57 64/.06)`) for the popular plan, the domain checker panel, dropdowns/popovers, and card hover.

---

## 6. Components (shadcn/ui mapping)

> The project uses shadcn v4 on **Base UI** (`@base-ui/react`). Every pattern below maps to a stock shadcn component.

### Buttons — `Button`
| Variant | Light background | Dark band |
|---|---|---|
| **Primary** | bg `primary` #007E40, text white; hover `brand-green-hover` | bg `brand-green` #0CC56A, text `teal-900`; hover `#34D685` |
| **Secondary** | 1px `border` + bg white, text `teal-900`; hover bg `surface-mint` | 1px `white/20`, text white; hover `white/8` |
| **Tertiary (link)** | text `primary`, underline on hover, trailing `ArrowRight` that nudges 2px | text `brand-green` |

| Size | Height | Padding-x | Use |
|---|---|---|---|
| `lg` | 52px | 24px | Hero CTAs, final CTA |
| `default` | 44px | 20px | Plan cards, forms (touch-safe) |
| `sm` | 36px | 14px | Desktop header only (visual size; 44px hit area via padding) |

States: radius 12px; **focus** 2px `focus-ring` outline with 2px offset (never removed); **pressed** `scale(.98)`; **disabled** 45% opacity with `cursor-not-allowed` and `aria-disabled`; **loading** spinner (`Loader2`, spinning) replaces the leading icon, the label stays, width is locked, and `aria-busy`.

### Cards — `Card`
- **Plan card:** radius 16px, padding 28px (24px mobile), level 0. Popular: 2px `primary` border, level 1, signal-line top edge (4px `brand-green` bar inset 28px), `Badge` "Popular".
- **Feature tile:** flat on mint, no border, 48px icon chip (`mint-tint` bg, `teal-900` icon); hover lifts to white with level-0 border.
- **Dark card** (on teal bands): `teal-800` bg, `white/10` border.

### Badge — `Badge`
- **Popular:** pill, `brand-green-strong` bg with white text, `Sparkles` 14px icon, 12/16 Poppins 600.
- **Neutral** (e.g. "Monthly", "Yearly", "Custom"): `surface-mint` bg, `teal-900` text.
- **Status:** success/danger tints, always with an icon.

### Tabs — `Tabs`
Segmented pill track (`surface-mint` bg, 4px inner padding, 12px radius). Active segment: white bg, level 1, `teal-900` text. Keyboard: arrow keys. Tabs are URL-synced (`?plans=vps`) so they can be deep-linked.

### Input + Select (domain checker)
Height 56px (hero) / 48px (elsewhere). 1px `border` on white, 12px radius. Hover: `border-strong`. Focus: 2px `primary` ring. Error: `danger` border plus a message below. The label is always visible (it can be visually small, but not placeholder-only).

### Accordion — `Accordion`
Full-width rows separated by hairlines, not cards. Question in Poppins 600 18px, 0-padded number prefix (`01`) in `muted-foreground`, `Plus` icon that rotates 45° to ×. Single-open.

### Table — `Table`
Add-ons and VPS comparison. Header row `surface-mint`; rows 56px; hairline separators; right-aligned tabular prices; the first column is sticky when the table scrolls horizontally.

### Navigation — `NavigationMenu` (desktop), `Sheet` (mobile)
See `pages/home.md §Header`.

### Others
`Tooltip` explains spec terms (e.g. "Processor Core", "Bandwidth"). `Dialog` is reserved for "Contact Sales" if a form is added later. `DropdownMenu` handles the "Login" target choice if needed.

---

## 7. Iconography

- **Lucide only**, 1.75px stroke. Sizes: 16 (inline), 20 (buttons/lists), 24 (feature icons), 32 (hero/feature-large).
- Icons sit in a 40/48px rounded-12 chip when used as feature markers.
- Decorative icons get `aria-hidden`; icon-only buttons get `aria-label`.
- Canonical map (use these consistently across the whole site):

| Concept | Lucide |
|---|---|
| Uptime | `Activity` |
| Security / SSL | `ShieldCheck`, `LockKeyhole` |
| Scalability | `TrendingUp` / `Maximize2` |
| Support | `Headset` |
| Data centers | `Globe2` / `Building2` |
| RAM | `MemoryStick` |
| CPU / Core | `Cpu` |
| Storage | `HardDrive` |
| Bandwidth | `ArrowDownUp` |
| Subdomains | `Network` |
| Mail | `Mail` |
| MySQL | `Database` |
| cPanel | `LayoutDashboard` |
| 1-click apps | `MousePointerClick` |
| IP protection | `ShieldBan` |
| PHP | `FileCode2` |
| DDoS | `ShieldAlert` |
| Backups | `DatabaseBackup` |
| Cloudflare / CDN | `CloudCog` |
| Firewall | `BrickWall` |
| Hotlink | `Link2Off` |
| Directory protection | `FolderLock` |
| Zero setup fees | `BadgePercent` |
| OS support | `Boxes` |
| Domain | `Globe` / `Search` |
| Transfer | `ArrowLeftRight` |
| Renewal | `RefreshCw` |
| Check | `Check` / `CircleCheck` |
| Error | `CircleAlert` / `CircleX` |

---

## 8. Motion (Framer Motion / `motion`)

| Token | Value | Use |
|---|---|---|
| `dur-fast` | 150ms | Hover, press, colour |
| `dur-base` | 220ms | Tabs indicator, accordion, dropdown |
| `dur-enter` | 360ms | Section reveal, result panel |
| `dur-exit` | 220ms | ~60% of enter |
| `ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entering |
| `ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | Leaving |
| `stagger` | 40ms | Card grids (max 6 staggered, then together) |
| `reveal-y` | 16px | Scroll reveal distance |

Rules:
- Animate **transform and opacity only**.
- Use **1–2 animated elements per viewport**.
- Scroll reveal happens once (`viewport={{ once: true, margin: "-80px" }}`).
- Pricing tab switch: crossfade + 8px slide, using `layoutId` for the active pill.
- Hero visual: slow (6–8s) pulse along network links; pauses when off-screen.
- `prefers-reduced-motion`: no translate, opacity-only 150ms, hero animation static. This is already enforced in `globals.css`; Framer should use `useReducedMotion()`.
- Never block input during animation.

---

## 9. Accessibility & quality gates

- WCAG 2.2 AA. All contrast pairs come from §2.
- Touch targets ≥44×44 with ≥8px spacing.
- Sticky header must not cover focused elements (`scroll-padding-top: 88px`).
- Skip link "Skip to content" as the first focusable element.
- Domain-checker results are announced via `aria-live="polite"`; errors use `role="alert"` and are linked with `aria-describedby`.
- Prices are read correctly: "৳2,619 per month" (visually hidden "per month").
- CLS < 0.1: reserve result-panel height and hero visual aspect ratio; fonts use swap.
- No horizontal page scroll at 390. Tables scroll **inside** their own wrapper with a visible fade + "Scroll →" hint.

## 10. Anti-patterns (from skill reasoning + brief)

❌ Glassmorphism stacks · ❌ neon/cyberpunk glow · ❌ emoji icons · ❌ invented prices/specs/claims · ❌ fake availability results · ❌ placeholder-only labels · ❌ `#0CC56A` text on white · ❌ more than one Popular badge per plan set · ❌ identical 12-card feature grid · ❌ auto-rotating carousels · ❌ stock photography · ❌ AWS-orange / DO-blue / Hostinger-purple cues.
