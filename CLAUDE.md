@AGENTS.md

# ADN Domain Manager — handoff notes for Claude Code

Single-page Next.js app for ADN DigiNet staff: domain availability (with prices) and an expiring-domains
table that joins the ResellerClub reseller account with WHMCS. README.md covers setup and deployment;
this file records what isn't obvious from the code.

## Stack and commands

- Next.js 16 (App Router, `output: "standalone"`), TypeScript, Tailwind v4, shadcn/ui (radix-nova), next-themes
  (light default), sonner, TanStack Table, MongoDB driver v7, zod v4, Vitest 5. Font: Poppins. Timezone: Asia/Dhaka.
- `npm run dev`, `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm run build:cpanel`.
- Secrets live only in `.env` (gitignored; see `.env.example`). Never print, log or commit them.
  `.env.development` / `.env.production` hold only `NEXT_PUBLIC_APP_URL`.

## Windows dev PC quirks (Application Control blocks native .node binaries)

- `scripts/next.mjs` launches Next with the SWC WASM build (`@next/swc-wasm-nodejs`, `NEXT_TEST_WASM_DIR`); builds use `--webpack`.
- Vitest runs with `--configLoader native` + `vitest.config.mjs` (custom resolver for `@/`, `server-only` stub) and
  the rolldown WASI binding. `vi.mock` doesn't bind here, so services use dependency injection
  (`createExpiringService`, `createLookupService`, `createAvailabilityService`, `createCache`).
- Log errors as strings in route handlers: logging an Error object crashed Next's dev code frame under WASM.
- On other machines these workarounds are harmless.

## Hosting

cPanel (Passenger, Setup Node.js App) via `npm run build:cpanel`; MongoDB is external (Atlas). Put the database name
in `MONGODB_URI` (otherwise the driver uses `test`). Production URL not chosen yet (`.env.production` placeholder).

## API facts verified against the live systems

ResellerClub (`RESELLER_BASE_URL`, `RESELLER_DOMAINCHECK_URL`):
- `domains/search.json` expiry filters take **unix seconds** (ms returns nothing); paginate with `recsindb`, 500/page.
  Row keys: `orders.orderid`, `entity.description`, `orders.endtime`, `entity.currentstatus`.
- `domains/available.json` is batched 50 TLDs per call.
- Prices: `products/category-keys-mapping.json` (`domorder: [{productKey: [tlds]}]`) joined with
  `products/reseller-cost-price.json` (`{key: {addnewdomain|renewdomain|addtransferdomain: {"1": "11.75"}}}`).
  The user chose the **cost price** as the base. 534/542 TLDs are priced (non-Latin IDNs aren't).

WHMCS (`WHMCS_URL`, POST form-encoded):
- Lists come as `domains.domain[]` / `products.product[]` / `invoices.invoice[]` / `items.item[]`, or `""` when empty.
- The reseller's WHMCS registrar module is named **`stargate`** (treated as ResellerClub family in `lib/merge.ts`).
- API role needs: GetClientsDomains, GetClientsDetails, GetClientsProducts, GetInvoices, GetInvoice (all granted now).
  WHMCS returns permission errors as HTTP 403 with a JSON body.
- `invoicenum` is empty on this install → show the invoice id.
- **Invoice due dates are unreliable** (an old paid invoice carried a domain's current due date). The invoice for a
  domain is the one whose domain line description period, e.g. `(22/12/2026 - 21/12/2027)`, starts on the domain's
  next due date; else the newest unpaid invoice; never older paid ones (`lib/services/invoices.ts`).
- Some domains are registered for several years but billed yearly in WHMCS, so the registry expiry can fall outside
  the selected month; WHMCS-only rows are looked up individually at the reseller (cached).

## Product decisions (from the user)

- Expiring table columns: Domain, Reseller Expiry, WHMCS Domain Due, Owner, Company, Invoice (number + status dot),
  Hosting (dot: green Active and not overdue, red otherwise, gray none), Status (icons only), Contact (phone/mail
  icons), eye button → details modal. No deletion date anywhere (removed on request).
- CSV export columns exactly: Due (WHMCS domain due), Domain, Company, Owner, Phone, Email, Invoice.
- WHMCS status filter defaults to Active only; all statuses selectable.
- Availability: 542 TLDs (`lib/tlds.ts`), defaults com, net, info, biz, co, org, us, name, in; no .bd TLDs.
  Price per row = cost + `PRICE_MARKUP_PERCENT` (30) rounded up to the cent, BDT = that × `USD_TO_BDT_RATE` (130)
  rounded up to a whole taka. Register / Renew / Transfer by status. Computed server-side so cost never reaches the browser.
- Cache: Mongo, TTL 1h (invoice lists 10 min), with a 60s circuit breaker so a slow DB never blocks responses.

## Working with this user

- Verify changes against the real APIs (small probe scripts that never print credentials) and the running dev
  server on localhost:3000 before reporting; report what was checked.
- Commit only when asked or at the end of an agreed change; never push without being asked.

## reseller-api/ (standalone Express service)

- Read-only REST API over ResellerClub for other ADN systems; plain ESM JavaScript, Express 5, Node >= 20.12,
  `node --test` tests with a fake reseller API (`cd reseller-api && npm test`). Excluded from the Next tsconfig/eslint.
- Own `.env` (`RESELLER_AUTH_USERID`, `RESELLER_API_KEY`, pricing vars). The user wants open access: the frontend calls
  plain paths, `API_ACCESS_KEY` is optional (empty = no key) and `CORS_ORIGINS` allows the frontend.
- Strips `domsecret`, customer `pin`, password fields. Unknown order/customer ids come back from ResellerClub as
  "You are not allowed to perform this action" (HTTP 500) → mapped to 404. Errors arrive as HTTP 500 + `{status:"ERROR"}`.
- Docs: `reseller-api/README.md` (routes, examples, cPanel deploy). Update it with every route change.

## Open items

- Production domain for `NEXT_PUBLIC_APP_URL`.
- Minor review leftovers: no warning when the WHMCS products call fails in single-domain search; no filter for
  deleted/archived reseller orders; clearer message for an unsupported typed TLD.
