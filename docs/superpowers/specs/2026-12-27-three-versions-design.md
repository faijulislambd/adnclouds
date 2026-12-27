# ADN Cloud: three design versions

Approved 2026-12-27. Three independent 7-page sites (`/v1`, `/v2`, `/v3`) share one data layer
(`lib/data`) and one set of logic components (`components/shared`). `/` is a chooser. The previous
one-page site is kept, with its own older plan data, at `/original`.

| | V1 Light | V2 Console | V3 Immersive |
|---|---|---|---|
| Idea | The price in Taka is the product | Configure a server, watch the price | Travel through the machine |
| Theme | light tokens | `.dark` on the whole version | light body, `.dark` scene bands |
| Signature | plan slider and 8-core diagram | VPS configurator in the hero | scroll-driven server rack |

## Decisions
- Scroll camera uses `motion` scroll values. drei `ScrollControls` takes over page scroll and conflicts with Lenis.
- Spec bars animate `scaleX`. FAQ height is the only non-transform animation.
- Popups render in portals outside the version wrapper, so they receive the `dark` class directly.
- Order links use a WHMCS `pid` where one is known (8 plans); all others open `cart.php`.
- Contact form composes an email to info@adndiginet.com. It never claims that a message was sent.
- Domain search shows available/unavailable only from a WHMCS answer.
- Version switcher shows in development, in Vercel previews, or with `NEXT_PUBLIC_SHOW_VERSION_SWITCHER=1`.

## Order of work
Foundation, V1, V2, V3. Each ends with tests, build, lint, a browser check and a commit.
