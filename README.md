# ADN Domain Manager

An internal one-page tool for ADN DigiNet staff. It has two parts:

- **Expiring domains** lists the domains that expire in a chosen month or date range. Each row joins:
  - from the **reseller account** (ResellerClub / LogicBoxes): the registry expiry date;
  - from **WHMCS**: the owner, company, phone, email, domain next due date, the domain's invoice, and any hosting package with its next due date.

  A domain that exists in only one system is flagged with a badge ("Not found in Reseller", "Not found in WHMCS" or "External registrar"). The table can be sorted, paged, filtered by WHMCS status and exported to CSV (columns: Due, Domain, Company, Owner, Phone, Email, Invoice; Due is the WHMCS domain due date). A search box looks up one domain directly in both systems and ignores the date filter.
- **Availability** checks one name across several TLDs (.com, .net, .org, .com.bd and more).

All dates are shown in **Asia/Dhaka** time. Every call to the reseller and WHMCS APIs runs on the server, so credentials never reach the browser.

## Requirements

- **Node.js 20.9 or newer.** Use the same version locally and in cPanel.
- **A MongoDB database**, for example MongoDB Atlas (free tier is fine). It caches API results for 1 hour and logs availability checks. If MongoDB is unreachable, the app keeps working without the cache.
- **A WHMCS API credential** (Setup → Staff Management → API Credentials). It needs these actions: `GetClientsDomains`, `GetClientsDetails`, `GetClientsProducts`, plus `GetInvoices` and `GetInvoice` for the Invoice column. Without the invoice actions the table still loads, with an "Invoices unavailable" warning.
- **A reseller API key** (Reseller panel → Settings → API).
- **IP allow-lists:** both WHMCS (General Settings → Security → API IP Access Restriction) and the reseller panel (API settings) only accept API calls from listed IP addresses. Add:
  - your office or dev machine's public IP, for local development;
  - the cPanel server's IP, for production.

## Configuration

Copy `.env.example` to `.env` and fill it in:

```bash
RESELLER_AUTH_USERID=        # reseller ID
RESELLER_API_KEY=
RESELLER_BASE_URL=https://httpapi.com/api
RESELLER_DOMAINCHECK_URL=https://domaincheck.httpapi.com/api
WHMCS_URL=https://portal.adndiginet.com/includes/api.php
WHMCS_IDENTIFIER=
WHMCS_SECRET=
MONGODB_URI=mongodb+srv://user:pass@cluster.example.mongodb.net/adn-domain-manager
```

Put the database name in the path of `MONGODB_URI`. If it's missing, the driver uses `test`.

Two optional settings control the prices shown in the availability checker:

```ini
PRICE_MARKUP_PERCENT=30   # added to the reseller cost price
USD_TO_BDT_RATE=130       # BDT = marked-up USD x rate, rounded up to a whole taka
```

### Development and production URL

The app's own address is set by the environment, so you never edit it by hand:

| Command | File loaded | `NEXT_PUBLIC_APP_URL` |
|---|---|---|
| `npm run dev` | `.env.development` | `http://localhost:3000` |
| `npm run build` / `npm start` / cPanel | `.env.production` | `https://domains.example.com` (placeholder) |

Once you have a domain for the tool, change the value in `.env.production` and rebuild. Keep secrets out of these two files: they are committed to git and shipped with the build. Secrets go in `.env` or in cPanel's environment variables.

## Local development

```bash
npm install
cp .env.example .env      # then fill it in
npm run dev               # http://localhost:3000
npm test                  # unit tests (Vitest)
npm run lint
```

### Note for this Windows PC

Windows Application Control blocks the native compiler binaries that Next.js and Vitest ship with (`next-swc.win32-x64-msvc.node` and Rolldown's binding). The project works around this without changing any system policy:

- **Next.js:** `npm run dev` and `npm run build` go through `scripts/next.mjs`. That script points Next at its official WebAssembly compiler (`@next/swc-wasm-nodejs`) and uses the webpack bundler, because Turbopack needs the native binary. On machines and servers where the native binary loads, Next simply ignores this.
- **Vitest:** the tests use `--configLoader native` and a small resolver plugin in `vitest.config.mjs`.

As a result, builds on this PC are slower than usual, but the output is identical.

## Deploying to cPanel (Setup Node.js App)

1. On your PC, build the bundle:

   ```bash
   npm run build:cpanel
   ```

   This creates `.next/standalone/`, a self-contained app that includes its own `node_modules`, the static assets and a cPanel startup file `server.js`. Any `.env` holding secrets is removed from the bundle.

2. Zip the **contents** of `.next/standalone/`, including the hidden `.next` folder. Upload the zip to a folder in your home directory, for example `~/adn-domain-manager`, and extract it there.

3. In cPanel, go to **Setup Node.js App → Create Application**:
   - **Node.js version:** 20.9 or newer
   - **Application mode:** Production
   - **Application root:** `adn-domain-manager`
   - **Application URL:** the domain or subdomain you want
   - **Application startup file:** `server.js`

4. Under **Environment variables**, add every key from `.env.example` with its real value. Alternatively, upload a filled-in `.env` file to the application root.

5. Click **Restart**. Do **not** run "npm install". The bundle already contains everything it needs.

6. Add the server's IP to the WHMCS and reseller API allow-lists (see Requirements).

To update the app later, rebuild, upload and extract over the old files, then click **Restart**.

## How data is loaded

- **Month or range view:**
  - The app fetches reseller orders whose expiry falls in the range (500 per page).
  - It loads the full WHMCS domain and product lists once and caches them for 1 hour, then joins everything on the server by domain name.
  - WHMCS domains that aren't at the reseller still appear when their WHMCS **next due date** falls in the range.
  - Owner details are fetched only for the domains in view, and are also cached for 1 hour.
  - **Invoice:** for each WHMCS domain in view, the app reads its client's recent invoices (cached 10 minutes) and opens them (cached 1 hour) to find the invoice whose domain line covers the period starting on the domain's next due date (e.g. "(22/12/2026 - 21/12/2027)"), or else the newest unpaid invoice for the domain. Older paid invoices are never shown. Invoice due dates are not used, because WHMCS can store dates there that do not match the billing period. It shows the invoice number, or the invoice id if sequential numbering is off.
- **Domain search** always queries both systems live, with no cache.
- **Availability prices** come from the reseller's cost price list (`products/reseller-cost-price.json`), cached for 1 hour. The server adds the markup and converts to BDT, so the cost price never reaches the browser. Each result shows the 1-year price for what you'd do next: Register (available), Renew (ours) or Transfer (registered elsewhere). TLDs without a listed price show none.
- **If one system fails,** the table still shows the other system's data with a warning. If both fail, you get an error and a Retry button.
- **To force fresh data,** delete the documents in the `api_cache` collection. They also expire on their own after 1 hour.

## Reseller API (separate service)

`reseller-api/` is a standalone, read-only Express API over the reseller account (availability with prices, price list, domains, expiring domains, orders, customers, balance). It has its own `package.json`, `.env` and tests and is not part of the Next.js build. See [reseller-api/README.md](reseller-api/README.md).

## Project layout

```
app/page.tsx                    the single page
app/api/{availability,expiring,domain}/route.ts   server routes
components/                     UI (header, theme toggle, availability checker, expiring table)
lib/reseller.ts, lib/whmcs.ts   typed API wrappers (retries, timeouts, readable errors)
lib/http.ts                     fetch with timeout + exponential backoff
lib/cache.ts, lib/mongo.ts      MongoDB cache (TTL index) and availability log
lib/merge.ts                    joins reseller + WHMCS data into table rows
lib/dates.ts                    Asia/Dhaka date ranges and formatting
tests/                          Vitest unit tests
scripts/next.mjs                Next CLI launcher (WASM fallback on this PC)
scripts/package-cpanel.mjs      builds the cPanel bundle
```

## Known limitations

- **No login:** the app has no sign-in of its own. Restrict access at the server, for example with cPanel's **Directory Privacy** or an IP allow-list.
