# Domain Manager — Design

Date: 2026-12-08 · Status: draft for approval

## Intent

An internal one-page tool for ADN DigiNet staff to (1) check domain availability across TLDs and
(2) see which domains expire in a given month/range, with reseller registry dates joined to WHMCS
billing/owner data, so staff can chase renewals. Mismatches between the two systems must be obvious.

## Goals

- Availability check for one name across many TLDs, with a clear status badge per TLD.
- Expiring-domains table for a month (default: current month, Asia/Dhaka) or custom date range.
- Each row merges reseller (expiry, deletion date) and WHMCS (owner, phone, email, domain due date,
  hosting package + hosting due date).
- Rows missing from either system get a badge ("Not found in Reseller" / "Not found in WHMCS") and "—" fields.
- Direct domain search that bypasses the date filter and cache and queries both systems live.
- Sort, client-side pagination, skeletons, empty state, error toasts, CSV export of the current view.

## Non-goals

- No auth/login in the app (it is an internal tool; deployment access control is out of scope — README notes this).
- No write actions (no renewals, no edits, no registrations).
- No background sync / cron jobs.
- No multi-page routing: everything lives in `app/page.tsx`.

## Anti-goals (failure even if it "works")

- Any credential reaching the browser (all upstream calls in route handlers only; no `NEXT_PUBLIC_` secrets).
- N+1 storms against WHMCS that make a month view slow or rate-limited.
- Silently dropping a domain that exists in only one system.
- Dates shown in UTC or the browser's zone instead of Asia/Dhaka.

## Constraints

- Next.js App Router + TypeScript, Tailwind, shadcn/ui, next-themes (light default), MongoDB.
- Secrets in `.env`; `.env.example` contains exactly:
  ```
  RESELLER_AUTH_USERID=
  RESELLER_API_KEY=
  RESELLER_BASE_URL=https://httpapi.com/api
  RESELLER_DOMAINCHECK_URL=https://domaincheck.httpapi.com/api
  WHMCS_URL=https://portal.adndiginet.com/includes/api.php
  WHMCS_IDENTIFIER=
  WHMCS_SECRET=
  MONGODB_URI=
  ```
  (Live reseller endpoints; switching to test.httpapi.com is just an env change.)
- Reseller API: GET, query string params, `auth-userid` + `api-key`. Repeated params for multiple TLDs.
- WHMCS API: POST `application/x-www-form-urlencoded` with `identifier`, `secret`, `action`,
  `responsetype=json`; no cookies sent. The server's IP must be on WHMCS's API IP allow-list (README notes this).
- Timezone Asia/Dhaka (UTC+6, no DST) for all ranges and display.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | **Bulk join**: pull reseller orders for the range (paged 500); pull the full WHMCS domain list and full product list once (paged), cache each in Mongo ~1h; join by domain name server-side. Fetch per-client details only for clients in the current result, cached. | First load after cache expiry takes seconds; then instant. WHMCS-only domains appear. Bounded WHMCS call count. |
| B | Per-row lookups (3 WHMCS calls per reseller domain). | Simple and fresh, but ~900 calls for 300 domains; WHMCS-only domains invisible. |
| C | Scheduled sync into Mongo. | Fastest reads but needs cron infrastructure and data is stale between syncs. Overkill. |

The user picked A.

## Design

### Visual system

- Font: **Poppins** via `next/font/google` (weights 400/500/600/700), set as the sans font. Tabular
  figures (`tabular-nums`) on date columns.
- Brand palette, from adndiginet.com's stylesheet: deep teal `#004050` (darker `#003940`), green
  `#0CC56A`, secondary greens `#006A44` / `#05AA85`, mint background `#F2F9F6`, foreground `#171717`.
- Mapping to shadcn CSS variables:
  - Light: `--background` #F2F9F6, `--card` white, `--primary` #004050 (white text, ~11:1),
    `--accent` #D5EBE1-ish mint tint, `--ring` #05AA85, `--secondary` light mint.
    The green #0CC56A is used as a **fill with dark text** or decorative accent only — never as text on
    light backgrounds (≈2.3:1 contrast fails).
  - Dark: deep teal-black background (around #06181C), cards slightly lighter, `--primary` #0CC56A with
    dark text, desaturated borders. Contrast checked separately for dark.
- Status badges always carry text (and an icon), never colour alone:
  - Available — green; Registered through us — teal/primary; Registered elsewhere — amber;
    Unknown — muted grey; Not found in Reseller / Not found in WHMCS — destructive-outline red.
- Dense dashboard layout: header (logo text "ADN Domain Manager" + theme toggle), then a Tabs
  component with "Availability" and "Expiring domains" (still one page). Max width container, cards.
- Sortable headers expose `aria-sort`; visible focus rings; toasts are polite (sonner) and errors
  persist until dismissed.

Layout sketch:

```
┌ ADN Domain Manager ────────────────────────────── [☀/☾] ┐
│ [ Availability ] [ Expiring domains ]                    │
├──────────────────────────────────────────────────────────┤
│ Year [2026▾] Month [Dec▾]  ( ) Custom range [📅 …]        │
│ [🔍 search a domain…        ] [Search]        [Export CSV] │
│ Domain ▲ | Res. Expiry | Deletion | WHMCS Due | Owner …   │
│ foo.com  | 12 Dec 2026 | —        | 12 Dec 26 | Rahim …   │
│ bar.net  | —           | —        | 20 Dec 26 | …  [Not found in Reseller] │
│                                   ‹ 1 2 3 › 25/page       │
└──────────────────────────────────────────────────────────┘
```

### Server modules (`lib/`)

- `lib/env.ts` — validates required env vars at first use (zod), clear error naming the missing key.
- `lib/http.ts` — `fetchWithRetry`: timeout (15s), up to 3 attempts with exponential backoff on network
  errors / 429 / 5xx; never retries 4xx. Errors carry the upstream system name and a readable message.
- `lib/reseller.ts` — typed wrapper:
  - `checkAvailability(name, tlds[])` → `{ domain, tld, status: 'available'|'regthroughus'|'regthroughothers'|'unknown' }[]`.
  - `searchByExpiry(startUnix, endUnix)` → all pages (`no-of-records=500`, `page-no` until `recsindb` reached) → `{ orderId, domain, expiry: Date, ... }[]`.
  - `getOrderDetails(orderId)` → typed details; used for deletion date.
  - `findByDomain(domain)` → search by `domain-name` for the live search path.
  - Reseller error bodies (`{status:"ERROR", message}`) become thrown errors with that message.
- `lib/whmcs.ts` — typed wrapper: `getAllDomains()` (paged via `limitstart`/`limitnum`), `getDomain(domain)`,
  `getClientDetails(clientId)`, `getAllProducts()` (paged), `getProductsByDomain(domain)`.
  `result: "error"` responses become thrown errors with WHMCS's message.
- `lib/mongo.ts` — cached client (global singleton for dev HMR).
- `lib/cache.ts` — `cached(key, ttlSeconds, fn)`: Mongo collection `api_cache` with TTL index on `expiresAt`.
  If Mongo is unreachable, log a warning and call `fn` directly (cache is an optimisation, not a dependency).
- `lib/dates.ts` — Dhaka helpers: month → `[start, end]` unix seconds at Dhaka midnight; format dates
  as `DD MMM YYYY` in Asia/Dhaka.
- `lib/merge.ts` — pure function joining reseller rows, WHMCS domains, products, and client details into
  `DomainRow`. Join key: lower-cased, trimmed domain name. Hosting match: product whose `domain` equals the
  domain name; if several, prefer Active status, then latest next due date.

### Route handlers (`app/api/`)

- `GET /api/availability?name=example&tlds=com&tlds=net` — validates input (name: letters/digits/hyphens,
  TLD from allow-list), calls reseller, logs each check to Mongo `availability_logs`
  (`{ name, tlds, results, checkedAt }`), returns results. Not cached (availability must be live).
- `GET /api/expiring?start=<unix>&end=<unix>` — approach A:
  1. Reseller orders in range (cached 1h, key includes range).
  2. WHMCS all domains + all products (cached 1h each, range-independent).
  3. WHMCS domains whose next due date falls in the range but which are absent from the reseller result
     are included as WHMCS-only rows.
  4. Client details for the distinct client IDs in the result (cached 1h per client, concurrency 5).
  5. Deletion date: from order details (cached 1h per order, concurrency 5). Builder confirms the field
     name against a live response; if no deletion date exists, show "—".
  6. Returns `DomainRow[]` and a `warnings[]` list (e.g. "WHMCS unavailable — showing reseller data only")
     so a partial outage degrades instead of failing the whole table.
- `GET /api/domain?q=example.com` — live (uncached) lookup in both systems for one domain, same row shape.

### Client components (`components/`)

- `site-header.tsx`, `theme-toggle.tsx`, `theme-provider.tsx`.
- `availability-checker.tsx` — name input + multi-select TLD (Popover with checkboxes; defaults
  .com .net .org .com.bd; list also includes .info .biz .xyz .io .co .bd .net.bd .org.bd), results as badges.
- `expiring-filters.tsx` — Year select (current year ±3, computed in JS from Dhaka "now"), Month select,
  Custom range Switch → shadcn Calendar range in a Popover (overrides year/month), domain search box.
- `expiring-table.tsx` — TanStack Table on shadcn Table: sorting, pagination (25/page, selectable),
  skeleton rows while loading, empty state, status badges.
- `csv-export.ts` — exports the current sorted+filtered rows (all pages of the current view) with
  Dhaka-formatted dates.
- Data fetching from the browser uses plain `fetch` to our route handlers; errors → sonner toast.

### Types

`DomainRow { domain; resellerExpiry?: string; deletionDate?: string; whmcsDomainDue?: string;
ownerName?; phone?; email?; hostingPackage?; hostingDue?; inReseller: boolean; inWhmcs: boolean;
whmcsStatus?; resellerStatus? }` — dates as ISO strings, formatted on the client in Asia/Dhaka.

### Deliverables

Working project, `README.md` (setup, env, WHMCS IP allow-list note, run/build), `.env.example`.

## Decisions from review

- **Hosting: cPanel "Setup Node.js App" (Phusion Passenger)**, so the server's fixed IP goes on the
  WHMCS API allow-list. MongoDB is external (e.g. Atlas) via `MONGODB_URI`.
  - `next.config.ts` uses `output: "standalone"`; a small `server.js` at the root starts the standalone
    Next server on Passenger's `PORT`, so cPanel's "Application startup file" is `server.js`.
  - Build happens locally (or in cPanel's terminal if available); README gives the exact upload/build
    steps, the Node version to pick in cPanel (≥ 20.9, which Next.js requires), and where to set the env vars
    (cPanel Node.js App environment variables, or `.env` in the app root).
  - The bulk WHMCS pull runs page requests with bounded concurrency (after reading `totalresults` from page 1).
  - MongoDB client is a module-level singleton.
- **WHMCS status filter:** a multi-select in the expiring filters, defaulting to active-ish statuses
  (Active, Pending, Pending Transfer, Grace, Redemption, Expired). Staff can tick any others
  (Cancelled, Transferred Away, Fraud) to include them. Filtering is client-side on cached data.
  Reseller-only rows are always shown. WHMCS status is shown as a badge.
- **External registrars (my call, the answer was unclear):** if a WHMCS domain's `registrar` field is set and
  isn't this reseller's module (e.g. not `resellerclub`/`logicboxes`-family), the row gets an "External registrar"
  badge instead of "Not found in Reseller". If every domain uses this reseller, this never triggers.
  Availability results for TLDs the reseller doesn't support show "unknown".

## Calls made during review (my calls, correctable)

- **Cache storage size:** bulk WHMCS lists are cached one Mongo document per upstream page
  (`whmcs:domains:page:N`, `whmcs:products:page:N`) plus a small manifest, so no document nears 16MB.
- **WHMCS-only rows use `nextduedate`** for the date filter (the brief is about chasing renewals, which is
  billing-driven). The WHMCS registrar expiry date is not shown.

## Calls left to the builder

- Exact shadcn colour values (beyond the anchors above) for borders/muted/etc., checked for 4.5:1.
- Retry/backoff numbers, cache key format, page size options.
- Whether Mongo cache uses the official driver (my call: official `mongodb` driver — simpler than Mongoose for a key/value cache and a log collection).
- Table library: TanStack Table (my call — shadcn's data-table pattern is built on it).
