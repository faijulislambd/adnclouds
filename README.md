# ADN Cloud website

Six complete designs of the ADN Cloud site, sharing one data layer.

| Route | Design |
|---|---|
| `/` | Chooser |
| `/v1` | Light, product-led |
| `/v2` | Dark console |
| `/v3` | Immersive 3D |
| `/v4` | Control room: live receipt, quick search, plan comparison, light and dark theme |
| `/v5` | Build your cloud in 5 chapters: a scroll story that ends on a launch board |
| `/v6` | Daylight laptop: a 3D laptop that opens as you scroll, with the working site on its screen |
| `/original` | Previous one-page design, with its own older plan data in `lib/content` |

Each version has a home page plus `hosting`, `vps`, `domains`, `ssl`, `pricing` and `support`.
Unknown addresses such as `/v2/xyz` show that version's own 404 page.

Short links work too: `/?v=2` opens `/v2`, and `/hosting?v=3` opens `/v3/hosting` (see `proxy.ts`).
The version switcher is always shown, also in production. To remove it, delete `<VersionSwitcher />` from the six layouts.
All version pages are `noindex` for now: remove `robots` from the chosen version's `layout.tsx` before launch.

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # checks prices against the approved brief, and domain parsing
npm run lint
npm run build
```

## Where things live
- `lib/data`: every price, plan, FAQ and contact detail for `/v1` to `/v6`. Edit here only, and update `tests/data.test.mjs` when a price changes.
- `components/shared`: logic used by all versions (domain search, plan slider, pricing card, tabs and add-ons table). The card, tabs and table copy ADN's live site, so keep their design the same in every version.
- `components/shared/three`: the interactive 3D scenes. They load only on computers with a mouse, and never with reduced motion. Phones show the pictures instead.
- `components/shared/lockup.tsx` and `public/brand`: the official ADN DigiNet logo and its light copy.
- `lib/plan-store.ts`: everything a visitor picks (slider positions, plan, compare list, domain, SSL), saved in their browser.
- `lib/version.ts`: `versionHref("v2", "/pricing")` builds every link inside a version. Do not write `/v2/...` by hand.
- `lib/data/images.ts` and `components/shared/floating-image.tsx`: the 3D illustrations and their motion. PNG originals are in `public/3D/src`.
- `components/v6/models.tsx`: the 3D laptop and monitor. Their shared sizes (screen, bezel, corner radius) are in `components/v6/device-size.ts`. The logo on the lid is `public/brand/adn-mark.svg`.
- `components/v6/screens.tsx`: the interfaces on the Version 6 laptop. Phones, reduced motion and "Simple view" show the same components as a normal page. The laptop positions for each chapter are in `components/v6/poses.ts`.
- `components/v1` to `v6`: each version's own design.

## Environment variables
Set these in `.env.local`. Never commit them.

| Name | Purpose |
|---|---|
| `WHMCS_API_URL` | WHMCS API address, for example `https://portal.adndiginet.com/includes/api.php` |
| `WHMCS_IDENTIFIER`, `WHMCS_SECRET` | WHMCS API credentials, used on the server only |

Without the WHMCS values, domain search only confirms that a name is valid and links to the portal.
Add rate limiting to `/api/domain/check` before connecting it to WHMCS.
