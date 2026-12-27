# Version 6 "Daylight Laptop" Plan

**Status:** approved and built. The final positions and sizes are in `components/v6/poses.ts`.

**Goal:** Add `/v6`, a light seven-page version whose home page is one scroll-driven scene: a silver 3D laptop with the real, working ADN Cloud UI on its screen.

**Architecture:** One pinned stage on the home page. GSAP ScrollTrigger writes a single progress value; the laptop pose, the lid angle, the camera and the active screen are all read from it. Headlines are normal HTML behind a transparent canvas. Each screen is a React component used twice: on the laptop (placed over the 3D screen by `PlaceScreen` in `device.tsx`, with the same maths as drei's `<Html transform>`, so it stays in the page's own React tree and Tab order) and as plain HTML in the fallback story, so both always have the same content.

**Tech stack:** everything needed is already installed (three, fiber, drei, gsap, @gsap/react, lenis). No new packages.

## Global constraints

- Light only: no `.dark` surfaces, no purple, no harsh black shadows. Colours from tokens; existing values in `globals.css` do not change.
- Prices, plans and copy come from `lib/data`. Domain search never fakes a result. PricingCard, PlanTabs and AddonsTable keep the live-site design.
- Text contrast at least 4.5:1 on white and on every mint image.
- 3D only behind the existing gate (mouse, at least 768px wide, capable hardware, motion allowed). DPR 1.5 at most. No drawing when off screen or in a background tab.
- Controls work by keyboard. CLS below 0.1. All internal links through `versionHref()`.
- Pinning uses pre-rendered wrappers and `pinType: "transform"` (learned in Version 5: it keeps focus and avoids layout shift).

## Images

Files are renamed, converted to WebP, and moved to lowercase `public/3D/v6/` (Linux servers treat `V6` and `v6` as different folders). The PNG originals move to `public/3D/src/v6/`.

| Name in the brief | File supplied |
|---|---|
| laptop-closed-light | Floating Silver Laptop on Mint Gradient |
| laptop-open-front-light | Modern Silver Laptop Dashboard Render |
| laptop-open-angle-light | Floating Laptop Analytics Dashboard |
| laptop-open-side-light | Silver Laptop with Mint Glow |
| monitor-desk-light | Minimal Green Dashboard Monitor |
| light-wash-hero | Soft Mint Diagonal Glow |
| light-wash-alt | Soft Mint Wave Gradient |
| light-radial | Soft Mint Green Halo |
| floor-reflection-light | Minimal Pale Mint Studio Backdrop |
| not in the brief, not used | Mint Green Dashboard Analytics |

The images have no transparency, so their edges are faded with a CSS mask.

## Measured contrast on the darkest part of each background

| Background | Dark teal | Body ink | Muted | Primary green |
|---|---|---|---|---|
| light-wash-hero | 9.51 | 7.74 | 4.12 (fails) | 3.89 (fails) |
| light-wash-alt | 10.52 | 8.57 | 4.56 | 4.30 (fails) |
| light-radial | 10.93 | 8.90 | 4.74 | 4.47 (fails) |
| floor-reflection-light | 11.13 | 9.06 | 4.82 | 4.55 |

Rule: on the images, headlines are dark teal, body text is body ink, and links are dark teal with an underline. Primary green is used for filled buttons (white text) and for text on white cards only.

## Home story

One stage, about seven screens of scrolling. Every chapter has a rest point where nothing moves, so the controls are steady while in use.

| Chapter | Laptop | On the screen | Headline (HTML) |
|---|---|---|---|
| 1 Intro | closed, slow turn, mint glow | nothing | Your business, in the cloud. |
| 2 Name | lid opens with scroll, front | DomainSearch | Start with your name. |
| 3 Website | turned about 35° left while moving, eases to about 12° at rest so the UI is readable | hosting slider and PricingCard | A home for your website. |
| 4 Power | thin side profile, then front | VPS configurator: Shared/Dedicated, RAM, OS, specs, monthly price | Power on demand. |
| 5 Security | camera pushes in; five mint glass shields gather round | padlock and `https://<their domain>` | Protected by default. |
| 6 Launch | pulls back, front | summary: domain, hosting, VPS, each with its own order link | Ready to power your business? |

- Headlines sit behind the canvas, so the lid covers part of them while moving. At each rest point they are fully readable.
- Off-chapter screens are not mounted. Chapter links (like Version 5's) let keyboard and screen-reader users jump to each chapter, and focus moves with them.
- Dragging the laptop body turns it up to about 15° and it springs back. Dragging on the screen uses the controls, not the laptop.
- A "Simple view" button switches to the fallback story at any time and is remembered.
- Choices are kept in the existing `lib/plan-store.ts`.

## Inner pages

`LaptopHero` with one fixed angle per page and one short scroll move (about 10° of turn, no pinning). Hosting, Domains, SSL, Pricing: laptop. VPS, Support: monitor, also built in code. Pricing and Support have no scroll effects beyond that hero. Below the hero: normal sections on white and mint with the shared cards, table, sliders and FAQ.

## Files

- Create `components/v6/`: `screens.tsx` (the six screens), `device.tsx` (laptop and monitor), `stage.tsx` (canvas, lights, poses), `director.tsx` (scroll to progress), `story.tsx` (chapters and headlines), `fallback.tsx` (stills with real UI), `laptop-hero.tsx`, `wash.tsx` (drifting backgrounds), `chrome.tsx` (header, footer), `kit.tsx`.
- Create `app/v6/`: layout, home, six pages, not-found, `[...missing]`.
- Modify `lib/version.ts`, `lib/data/images.ts`, `components/shared/domain-search.tsx` (v6 look), `components/shared/version-switcher.tsx` (six buttons fit a 375px phone), `app/page.tsx` (sixth card), `proxy.ts` (`[1-6]`), `README.md`, `app/globals.css` (additions only).

## Steps

- [ ] **1. Screen test.** Laptop with the hosting screen only. Measure text size, clicks, keyboard, select menus and frame rate at 1280, 1440 and 1920. Continue only if body text on the screen shows at 12px or more. If it does not, enlarge the laptop at rest points before trying anything else.
- [ ] **2. Images and routes.** Convert images, add v6 everywhere, build layout, header, footer, 404.
- [ ] **3. Fallback story and inner pages.** Complete, working site with no 3D. This is what phones and reduced motion get.
- [ ] **4. Laptop, monitor, light, shadow, reflection.**
- [ ] **5. Scroll story.** Poses, headlines, screens, drag, chapter links, simple view.
- [ ] **6. Inner page heroes.**
- [ ] **7. Verify** (below), then commit `feat: version 6 daylight laptop scroll story`.

## Verification

- Build, lint and data tests with zero errors; no console errors or hydration warnings.
- 7 pages at 375, 768, 1024, 1280 and 1440, with and without reduced motion; automated accessibility check at 375 and 1440.
- Contrast measured from screenshots at each rest point, not only from tokens.
- Full story twice: with a real domain and choices, and with everything skipped. By mouse, and by keyboard alone.
- Frame rate while scrolling, layout shift with wheel scrolling, Lighthouse on home and pricing.
- Versions 1 to 5 rechecked, because shared files change.
