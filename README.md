# ADN Cloud website

Three complete designs of the ADN Cloud site, sharing one data layer.

| Route | Design |
|---|---|
| `/` | Chooser |
| `/v1` | Light, product-led |
| `/v2` | Dark console |
| `/v3` | Immersive 3D |
| `/original` | Previous one-page design, with its own older plan data in `lib/content` |

Each version has a home page plus `hosting`, `vps`, `domains`, `ssl`, `pricing` and `support`.

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # checks prices against the approved brief, and domain parsing
npm run lint
npm run build
```

## Where things live
- `lib/data`: every price, plan, FAQ and contact detail for `/v1`, `/v2` and `/v3`. Edit here only, and update `tests/data.test.mjs` when a price changes.
- `components/shared`: logic used by all versions (domain search, pricing card, plan picker).
- `components/v1`, `v2`, `v3`: each version's own design.

## Environment variables
Set these in `.env.local`. Never commit them.

| Name | Purpose |
|---|---|
| `WHMCS_API_URL` | WHMCS API address, for example `https://portal.adndiginet.com/includes/api.php` |
| `WHMCS_IDENTIFIER`, `WHMCS_SECRET` | WHMCS API credentials, used on the server only |
| `NEXT_PUBLIC_SHOW_VERSION_SWITCHER` | Set to `1` to show the version switcher in a production build |

Without the WHMCS values, domain search only confirms that a name is valid and links to the portal.
Add rate limiting to `/api/domain/check` before connecting it to WHMCS.
