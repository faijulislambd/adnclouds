# Five Versions Plan: PlanSlider, ADN pricing, real logo, V4, V5, interactive 3D

**Status:** approved and built. The commits are on the `design-versions` branch.

**Goal:** Add versions 4 and 5, and give all five versions one plan slider, ADN's live pricing design, and the real ADN logo.

**Architecture:** Everything about plans lives in `lib/data`; everything a visitor picks lives in one small store, `lib/plan-store.ts`, saved in localStorage. The slider, receipt, plan bar, compare drawer, launch board and 3D scenes all read that store, so they cannot disagree. Each version keeps its own chrome and layouts; cards, tabs and tables are shared and look the same everywhere.

**Tech stack:** Next 16.4 (cacheComponents), React 19.3, Tailwind 4, Base UI/shadcn, motion, three + fiber + drei. New: `next-themes`, `cmdk`, `gsap`, `@gsap/react`.

## Global constraints
- Exact ADN prices as display strings. Never compute, total, round or count up a price. Period stays "/monthly" or "/Year".
- Do not change existing colour values in `globals.css`; new shades are new tokens (light + dark). No hex in components.
- WCAG AA, 44px targets, visible focus, reduced motion respected, no invented content, DomainSearch never claims a result.
- Animate only transform/opacity, 150-400ms (loops and scroll-scrubbed motion excepted). CLS < 0.1.
- 3D: `next/dynamic` + `ssr:false`, existing gate, DPR <= 1.5, paused off-screen and in hidden tabs, poster on phones and with reduced motion.
- Every internal link through `versionHref()`. `robots: { index: false }` on all versions.
- Read the matching guide in `node_modules/next/dist/docs/` before using a Next API.

## Measured from ADN's live pages (2026-12-27)
| Part | Live value |
|---|---|
| Tabs | white, 2px #E5E7EB border, 16px radius, 12px padding; active #004050 fill, 16px radius; tagline under each VPS and add-on title |
| Card | white, square corners, 40px padding (32 tablet, 20 phone), 32px gap, 3 per row, leftovers centred |
| Icon tile | 72px, #CBE7D9, 16px radius, 24px gap to the text |
| Price | Poppins 700 36px (600 24px on phones) |
| Button | full width, 68px tall, 8px radius, 2px #0CC56A border, 16px bold, below the feature list |
| Popular | 2px #0CC56A card border; pill 12px radius, 20px from top and right |
| Add-ons | header #004050 with white 14px bold text; rows alternate #D7EEE2 / #EEF8F3 |

Prices and specs of all 22 plans and 7 add-ons match `lib/data`. All 22 order IDs are public:
hosting 83 85 308 309 310 180 181 182 183 184; shared 187 188 189 191 198; dedicated 190 192 193 194 195 196 197.

## File map
| File | Job |
|---|---|
| `lib/data/plans.ts` | add the 14 missing order IDs, taglines, `planTicks` |
| `lib/plan-store.ts` | `usePlanStore()`: `{ product, index: Record<Product, number>, setIndex, domain, picked, compare, ssl }`, versioned localStorage key, safe on the server |
| `components/shared/plan-slider.tsx` | `<PlanSlider products? showCard? both? onPlanChange? />` |
| `components/shared/storage-slider.tsx` | extra storage add-on, 10/20/50 GB |
| `components/shared/{pricing-card,plan-tabs,addons-table}.tsx` | ADN design, no per-version looks |
| `components/shared/lockup.tsx`, `public/brand/*.svg` | official logo + divider + "Cloud" |
| `components/shared/three/*` | rack, chip, globe, shield, moved from `components/v3/three` for reuse |
| `components/v4/*`, `app/v4/*` | control room: theme toggle, plan studio, receipt, palette, plan bar, compare drawer |
| `components/v5/*`, `app/v5/*` | story: chapters, progress dots, browser mock-up, launch board |

## Tasks
Each task ends with lint, tests and build passing, browser checks at 5 widths, and its commit.

### Task 1: PlanSlider - `feat: shared PlanSlider across products`
- [ ] Failing tests first: ticks equal the brief's steps for every product; start index is the first Popular plan; order IDs match the list above; every price the slider can render is in the data.
- [ ] Store, PlanSlider and storage slider. Native range input, one step per plan, Home/End, `aria-valuetext` "Shared 2 GB, Small Business, ৳2,619 per month", clickable ticks, Popular marker, Smaller/Bigger buttons, log-scaled spec bars, crossfade on price.
- [ ] Place it: Home, Hosting (above the plans), VPS (with "show both"), Pricing (top) in V1-V3; storage slider on VPS and Pricing. Remove V1's `PlanSizer`, V2's home plan rail and V3's "Popular plans", which it replaces. V2's hero configurator stays.
- [ ] Browser test: keyboard, mouse, touch; scan the page on every step and fail on any ৳ value not in `lib/data`.

### Task 2: Pricing design - `feat: ADN pricing cards and add-ons table matched to live site`
- [ ] New tokens for the table header, table rows and card border, light and dark.
- [ ] Rebuild PricingCard, PlanTabs, AddonsTable to the measurements above; use them in V1-V3; delete the per-version looks.
- [ ] Compare computed styles against the live page with a script, plus side-by-side screenshots.

### Task 3: Logo - `feat: official ADN logo lockup`
- [ ] Save the downloaded file unchanged as `adn-logo.svg`; make `adn-logo-light.svg` by replacing only #4D4D4F with white (10 places) and add the comment about an official reversed logo.
- [ ] Test: apart from that comment and those 10 colours, both files are identical. Replace every text logo, 120px minimum, native ratio.

### Task 4: Version 4 - `feat: version 4 control room with theme toggle`
- [ ] Theme: `next-themes` in the V4 layout only. The class is removed on leaving V4, so dark mode cannot leak into V1, V2, V3 or V5.
- [ ] Plan Studio hero with Spec Receipt, Command palette, "Your plan" bar, Compare drawer (the "+ Compare" control sits under the card, so the card design is untouched), seven pages.
- [ ] Contrast check on every page in both themes; no flash and no hydration warning on load with a saved theme.

### Task 5: Version 5 - `feat: version 5 build-your-cloud story`
- [ ] Five chapters on GSAP ScrollTrigger + Lenis, progress dots as real links, plain vertical page with the same controls for reduced motion, phones and low-power devices.
- [ ] Launch board from the store, defaults when skipped: "yourbusiness.com" and the Popular plans, labelled as suggestions. Six calm inner pages without GSAP.
- [ ] Test the story with every choice made and with none.

### Task 6: 3D - `feat: interactive 3D scenes`
- [ ] Rack (drag, hover tooltips, click to page, follows the slider), chip (8 cores, hover labels), domain globe with typed name on four TLD tiles, exploding shield with lock animation, packet backdrop.
- [ ] A normal HTML link or button beside each scene does the same as every clickable object. drei `<Text>` uses a font file in `public/`, not its default remote font.
- [ ] Measure frame time on desktop; leave bloom out unless it holds 60fps.

### Task 7: Links - `feat: switcher and links for 5 versions`
- [ ] Switcher 1-5, chooser with 5 cards, `?v=4` and `?v=5`, styled 404s, titles, README.

### Task 8: Final check
- [ ] 35 URLs at 375 and 1440, V4 in both themes; click every link and switcher; Lighthouse on each home, Pricing and Support page; final report.
