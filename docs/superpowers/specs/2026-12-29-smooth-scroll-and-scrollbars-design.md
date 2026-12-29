# Smooth scrolling and a scrollbar per version

Approved 2026-12-29 (plan "A", Version 5 option 1).

## Intent
Scrolling should feel smooth and natural on desktop, and each of the six design versions gets a scrollbar that
matches its look. Both are enhancements: native scrolling (keyboard, screen readers, touch) always keeps working.

## Decisions
- **One Lenis instance** (`lenis` 1.3.32, `ReactLenis root`) in the root layout: `lerp 0.1`, smooth wheel, touch native.
  Off for reduced motion, touch screens and `/original` (the copy of the live site).
- **Frames**: Lenis runs on its own rAF loop; the GSAP scenes in Versions 5 and 6 move it onto `gsap.ticker`
  (`driveWithGsap`), with `ScrollTrigger.update` on every Lenis scroll and `lagSmoothing(0)`. GSAP stays out of
  Versions 1, 2 and 4.
- **Anchors**: one click handler for same-page `#` links, offset by the measured `[data-sticky-header]`, focus moves
  to the target. **Routes** start at the top instantly.
- **Inner scrolling**: `data-lenis-prevent` on dialogs, sheets, select menus, the command list, tables, side and
  mobile nav. Lenis stops while a Base UI popup locks the page (body `overflow: hidden`, or an open dialog/select).
- **Scrollbar**: one engine (`components/shared/scroll/scrollbar.tsx`) and six skins (`skins.tsx`): Pill, Ruler,
  Data packet, Rack meter, Chapters, Glass. Desktop with a mouse at 1024px and wider only; the native scrollbar is
  hidden only while it shows. Position is written to CSS variables (transform only). Markers come from
  `data-scroll-section`, or from `useScrollMarkers` where a pinned story knows the real positions.
- **Version 5 (option 1)**: the header always stays sticky. With the custom scrollbar the chapter line moves into the
  Chapters scrollbar; elsewhere a compact header with the chapter line under it. One chapter store (`useChapter`)
  feeds both; the sideways Products row counts as Home, which was why the indicator stayed on "Name".
- **Version 6**: the chapter rail becomes the Glass scrollbar's markers, at the story's exact chapter positions.

## Approaches considered
1. Root Lenis with GSAP handing (chosen): one instance, no GSAP cost on pages without scenes.
2. Root Lenis always on `gsap.ticker`: simplest sync, but loads GSAP into every version.
3. Keep per-version instances: no shared rules, risk of two instances at once.

## Update (domain search brief)
Only two skins remain: **Pill** (Versions 1 and 3) and **Rail** (Versions 2, 4, 5, 6: the Ruler without its ticks and
readout). Section markers are gone, so Version 5's chapter line sits under the sticky header on every screen
(`--v5-bar` 116px, 132px on wide screens with a mouse) and Version 6 keeps its own chapter rail.
