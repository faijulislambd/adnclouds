# Domain Manager Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One-page internal Next.js tool for ADN DigiNet staff: TLD availability check + expiring-domains table joining reseller (ResellerClub/LogicBoxes) and WHMCS data.

**Architecture:** Typed server-only wrappers (`lib/reseller.ts`, `lib/whmcs.ts`) behind App Router route handlers. Expiring view uses bulk join (approach A): reseller orders for the range + full WHMCS domain/product lists cached in MongoDB for 1h, joined server-side by normalised domain name in a pure `merge` function. Client components on a single `app/page.tsx` call only our own `/api/*` routes.

**Tech Stack:** Next.js (latest, App Router, TS, `output: "standalone"`), Tailwind v4, shadcn/ui, next-themes, sonner, TanStack Table, react-day-picker (via shadcn Calendar), official `mongodb` driver, zod, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-08-domain-manager-design.md`

## Global Constraints

- No credential ever reaches the browser: wrappers import `"server-only"`; no `NEXT_PUBLIC_` secrets.
- Env keys exactly: `RESELLER_AUTH_USERID`, `RESELLER_API_KEY`, `RESELLER_BASE_URL` (default `https://httpapi.com/api`), `RESELLER_DOMAINCHECK_URL` (default `https://domaincheck.httpapi.com/api`), `WHMCS_URL` (default `https://portal.adndiginet.com/includes/api.php`), `WHMCS_IDENTIFIER`, `WHMCS_SECRET`, `MONGODB_URI`.
- Reseller: GET, all params in query string, repeated params for arrays (`tlds=com&tlds=net`).
- WHMCS: POST `application/x-www-form-urlencoded`, fields `identifier`, `secret`, `action`, `responsetype=json`; `credentials: "omit"`, no Cookie header.
- Timezone Asia/Dhaka (UTC+6, no DST) for all ranges and displayed dates. Display format `DD MMM YYYY` (e.g. `08 Dec 2026`).
- Cache TTL 3600s in Mongo collection `api_cache` (TTL index on `expiresAt`); availability log collection `availability_logs`. Mongo down ⇒ bypass cache, never fail the request.
- Retries: 3 attempts, 15s timeout per attempt, backoff 500ms × 2^n; retry only network errors, 429, 5xx.
- Font Poppins (400/500/600/700) via `next/font/google`. Light theme default.
- Brand anchors — light: background `#F2F9F6`, foreground `#171717`, primary `#004050` (fg white), ring `#05AA85`, accent tint `#D5EBE1`; dark: background ≈ `#06181C`, primary `#0CC56A` (fg `#06181C`). `#0CC56A` is never text on a light background.
- Default WHMCS statuses shown: Active, Pending, Pending Transfer, Grace, Redemption, Expired. Others selectable: Cancelled, Transferred Away, Fraud.
- Missing-system copy exactly: `Not found in Reseller`, `Not found in WHMCS`, `External registrar`; missing fields render `—`.
- Hosting: cPanel Node.js App (Passenger), startup file `server.js`, Node ≥ 20.9.
- App URL switches by environment via Next's built-in env files: `.env.development` → `NEXT_PUBLIC_APP_URL=http://localhost:3000` (used by `npm run dev`), `.env.production` → `NEXT_PUBLIC_APP_URL=https://domains.example.com` placeholder (used by `npm run build`/`start`; user sets real domain later). Secrets stay in `.env` / `.env.local`. Used for `metadataBase` and logged at startup; browser fetches stay relative (`/api/...`).
- Commits are local only; never push.

## Review Focus

1. **Messy domain input** (`  Example.COM `, `www.example.com`, `https://example.com/`) — search and availability normalise to `example.com`; availability strips a typed TLD from the name. → tests in Task 3 (`normalizeDomain`, `splitNameAndTld`).
2. **Dhaka month boundaries** — an expiry at `2026-12-31T23:30+06:00` belongs to December; `2026-12-01T00:10+06:00` is not November. → tests in Task 3.
3. **Reseller pagination edge** — `recsindb` exactly 500, 501, and `0` (empty result has no numbered keys). → tests in Task 4.
4. **Partial outage** — WHMCS throws ⇒ `/api/expiring` returns reseller rows + a warning; Mongo unreachable ⇒ results still returned. → tests in Tasks 6 and 8.
5. **CSV content** — commas, quotes and newlines in owner names, Bangla text opening correctly in Excel (UTF-8 BOM). → tests in Task 10.

---

## File Structure

```
app/layout.tsx, app/page.tsx, app/globals.css
app/api/availability/route.ts, app/api/expiring/route.ts, app/api/domain/route.ts
components/ui/*                (shadcn generated)
components/theme-provider.tsx, theme-toggle.tsx, site-header.tsx
components/availability-checker.tsx
components/expiring/expiring-panel.tsx      (state + fetching)
components/expiring/expiring-filters.tsx
components/expiring/expiring-table.tsx
components/expiring/columns.tsx
components/status-badge.tsx
lib/env.ts, lib/http.ts, lib/dates.ts, lib/domain.ts
lib/reseller.ts, lib/whmcs.ts, lib/mongo.ts, lib/cache.ts
lib/merge.ts, lib/types.ts, lib/csv.ts, lib/concurrency.ts
lib/services/expiring.ts, lib/services/lookup.ts
tests/**/*.test.ts
server.js, next.config.ts, .env.example, README.md, vitest.config.ts
```

---

### Task 1: Scaffold, theme, header

**Files:** Create the Next app in place; `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `components/theme-provider.tsx`, `components/theme-toggle.tsx`, `components/site-header.tsx`, `vitest.config.ts`, `.env.example`, `.gitignore`, `next.config.ts`.

**Interfaces:** Produces `<SiteHeader />`; `app/page.tsx` renders header + shadcn `Tabs` with values `availability` and `expiring` (placeholder content).

- [ ] **Step 1:** `git init`; run `npx create-next-app@latest . --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm` (keep `docs/`).
- [ ] **Step 2:** `npx shadcn@latest init` (neutral base), then `npx shadcn@latest add card tabs table input select button badge popover calendar skeleton switch checkbox label sonner command`.
- [ ] **Step 3:** `npm i next-themes mongodb zod @tanstack/react-table server-only date-fns` and `npm i -D vitest @vitest/coverage-v8`. `vitest.config.ts`: node environment, alias `@` → root, `server-only` aliased to an empty module for tests. Add `"test": "vitest run"` script.
- [ ] **Step 4:** In `globals.css` map the brand anchors from Global Constraints onto shadcn variables for `:root` and `.dark` (fill remaining tokens — muted, border, secondary, destructive, card, popover — keeping text ≥ 4.5:1). Add `--success` (`#006A44` light / `#0CC56A` dark) and `--warning` (amber-700 light / amber-400 dark) tokens for badges.
- [ ] **Step 5:** `layout.tsx`: Poppins via `next/font/google` as `--font-sans`; `ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}`; `<Toaster richColors closeButton />`. `ThemeToggle` is an icon button with `aria-label="Toggle theme"`.
- [ ] **Step 6:** `next.config.ts`: `output: "standalone"`. `.env.example` with the exact keys/defaults from Global Constraints. Create committed `.env.development` and `.env.production` with `NEXT_PUBLIC_APP_URL` (values in Global Constraints); `layout.tsx` sets `metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000")`. `.gitignore` ignores `.env` and `.env*.local` but not `.env.development`/`.env.production`.
- [ ] **Step 7:** Verify: `npm run build` succeeds; `npm run dev` shows header, toggle switches light/dark, Poppins applied.
- [ ] **Step 8:** Commit `chore: scaffold Next.js app with ADN theme`.

### Task 2: env + HTTP retry

**Files:** `lib/env.ts`, `lib/http.ts`, `tests/http.test.ts`, `tests/env.test.ts`

**Interfaces — Produces:**
- `getEnv(): Env` (zod-parsed, memoised; throws `Missing environment variable(s): WHMCS_SECRET, …`).
- `class UpstreamError extends Error { system: "reseller" | "whmcs"; status?: number }`
- `fetchWithRetry(system: UpstreamError["system"], url: string, init?: RequestInit, opts?: { attempts?: number; timeoutMs?: number; baseDelayMs?: number }): Promise<Response>`

- [ ] **Step 1: Tests** (mock `globalThis.fetch`, `baseDelayMs: 0`):
  - `retries 503 then succeeds` → fetch called 2×, returns 200 response.
  - `does not retry 400` → called 1×, throws `UpstreamError` with `status 400`, message contains `reseller`.
  - `gives up after 3 attempts on network error` → called 3×, rejects `UpstreamError`.
  - `aborts after timeoutMs` → fetch that never resolves + `timeoutMs: 10` rejects with message containing `timed out`.
  - `getEnv lists every missing key`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: env validation and retrying fetch`.

### Task 3: dates + domain helpers

**Files:** `lib/dates.ts`, `lib/domain.ts`, `tests/dates.test.ts`, `tests/domain.test.ts`

**Interfaces — Produces:**
- `DHAKA_TZ = "Asia/Dhaka"`
- `monthRange(year: number, month1to12: number): { start: number; end: number }` (unix seconds, Dhaka-midnight inclusive start, end = last second of month).
- `dayRange(from: Date, to: Date): { start; end }` — calendar days interpreted in Dhaka.
- `dhakaNow(): { year: number; month: number }`
- `formatDhaka(iso?: string): string` → `"08 Dec 2026"` or `"—"`.
- `parseWhmcsDate(s?: string): string | undefined` — `"YYYY-MM-DD"` → ISO at Dhaka midnight; `"0000-00-00"`/empty → undefined.
- `normalizeDomain(input: string): string`; `splitNameAndTld(input: string, knownTlds: string[]): { name: string; tld?: string }` (longest-suffix match so `foo.com.bd` → `foo` + `com.bd`).

- [ ] **Step 1: Tests:**
  - `monthRange(2026,12)` → `start === Date.parse("2026-12-01T00:00:00+06:00")/1000`, `end === Date.parse("2027-01-01T00:00:00+06:00")/1000 - 1`.
  - Expiry `2026-12-31T23:30+06:00` within Dec range; `2026-12-01T00:10+06:00` outside `monthRange(2026,11)`.
  - `formatDhaka("2026-12-07T20:00:00Z") === "08 Dec 2026"`; `formatDhaka(undefined) === "—"`.
  - `parseWhmcsDate("0000-00-00") === undefined`.
  - `normalizeDomain("  https://www.Example.COM/ ") === "example.com"`.
  - `splitNameAndTld("foo.com.bd", ["com","com.bd","bd"])` → `{name:"foo", tld:"com.bd"}`; `splitNameAndTld("foo", …)` → `{name:"foo"}`.
- [ ] **Step 2–4:** fail → implement (use `Intl.DateTimeFormat` with `timeZone: DHAKA_TZ`; fixed +06:00 offset arithmetic for ranges) → pass.
- [ ] **Step 5:** Commit `feat: Dhaka date and domain helpers`.

### Task 4: Reseller wrapper

**Files:** `lib/reseller.ts`, `tests/reseller.test.ts`

**Interfaces:**
- Consumes: `getEnv`, `fetchWithRetry`, `normalizeDomain`.
- Produces:
  - `type Availability = "available" | "regthroughus" | "regthroughothers" | "unknown"`
  - `checkAvailability(name: string, tlds: string[]): Promise<{ domain: string; tld: string; status: Availability }[]>` — one entry per requested TLD, in request order; missing key in response ⇒ `"unknown"`.
  - `type ResellerOrder = { orderId: string; domain: string; expiry?: string; status?: string }`
  - `searchByExpiry(start: number, end: number): Promise<ResellerOrder[]>`
  - `findByDomain(domain: string): Promise<ResellerOrder | undefined>` (search.json with `domain-name`, `no-of-records=10`, `page-no=1`, exact-match filter).
  - `getOrderDetails(orderId: string): Promise<Record<string, unknown>>`; `extractDeletionDate(details: Record<string, unknown>): string | undefined`.

Mapping from search.json rows: `entity.description` → domain, `orders.orderid` → orderId, `orders.endtime` (unix s) → expiry ISO, `entity.currentstatus` → status. Error bodies `{status:"ERROR"|"error", message}` ⇒ `UpstreamError("reseller", message)`.

- [ ] **Step 1: Tests** (mock fetch, assert URLs):
  - availability URL contains `auth-userid=`, `api-key=`, `domain-name=foo`, `tlds=com&tlds=net`; response `{"foo.com":{"status":"available"},"foo.net":{"status":"regthroughus"}}` + requested `org` → org is `unknown`.
  - search with `recsindb:"501"` fetches pages 1 and 2 (`page-no=2`), returns 501 orders; `recsindb:"500"` fetches only page 1; `recsindb:"0"` returns `[]`.
  - error body `{status:"ERROR",message:"Invalid auth"}` → rejects with message `Reseller: Invalid auth`.
  - `extractDeletionDate` returns ISO for a unix value under the first present key of `["deletiontime","deletiondate","orders.deletiontime"]`, else undefined.
- [ ] **Step 2–4:** fail → implement → pass.
- [ ] **Step 5 (manual, needs credentials):** run `npx tsx scripts/probe-reseller.ts <orderId>` (throwaway, not committed) printing `getOrderDetails` keys; if the deletion field name differs, add it to the key list and its test.
- [ ] **Step 6:** Commit `feat: reseller API wrapper`.

### Task 5: WHMCS wrapper

**Files:** `lib/whmcs.ts`, `tests/whmcs.test.ts`

**Interfaces:**
- Consumes: `getEnv`, `fetchWithRetry`, `parseWhmcsDate`, `normalizeDomain`.
- Produces:
  - `whmcsCall<T>(action: string, params?: Record<string, string | number>): Promise<T>`
  - `type WhmcsDomain = { id: number; clientId: number; domain: string; nextDueDate?: string; expiryDate?: string; status: string; registrar?: string }`
  - `type WhmcsProduct = { id: number; clientId: number; domain: string; name: string; status: string; nextDueDate?: string }`
  - `type WhmcsClient = { id: number; name: string; phone?: string; email?: string }` (name = `firstname lastname`, falls back to `companyname`)
  - `getAllDomains(): Promise<WhmcsDomain[]>`, `getAllProducts(): Promise<WhmcsProduct[]>` — page 1 with `limitnum=250`, read `totalresults`, fetch remaining pages with `mapLimit` concurrency 4.
  - `getDomain(domain): Promise<WhmcsDomain[]>`, `getProductsByDomain(domain): Promise<WhmcsProduct[]>`, `getClientDetails(clientId): Promise<WhmcsClient>`.
- Also create `lib/concurrency.ts`: `mapLimit<T, R>(items: T[], limit: number, fn: (t: T) => Promise<R>): Promise<R[]>` (order-preserving), with its test.

Response shapes: `domains.domain[]` (`id, userid, domainname, nextduedate, expirydate, status, registrar`), `products.product[]` (`id, clientid, domain, name, status, nextduedate`), `GetClientsDetails` → `client.{firstname,lastname,companyname,email,phonenumber}`. Empty list responses may omit the array (`domains: ""`) ⇒ `[]`. `result:"error"` ⇒ `UpstreamError("whmcs", message)`.

- [ ] **Step 1: Tests:**
  - request is POST, `content-type: application/x-www-form-urlencoded`, body has `identifier`, `secret`, `action=GetClientsDomains`, `responsetype=json`, `limitstart=0`, `limitnum=250`; `init.credentials === "omit"`; no `cookie` header.
  - `totalresults: 600` ⇒ 3 calls with `limitstart` 0, 250, 500; 600 domains returned.
  - `domains: ""` ⇒ `[]`.
  - `{result:"error",message:"Authentication Failed"}` ⇒ rejects `WHMCS: Authentication Failed`.
  - `getClientDetails` maps `phonenumber` → `phone`, name `"Rahim Uddin"`.
  - `mapLimit` never runs more than `limit` at once and keeps order.
- [ ] **Step 2–4:** fail → implement → pass.
- [ ] **Step 5:** Commit `feat: WHMCS API wrapper`.

### Task 6: Mongo + cache

**Files:** `lib/mongo.ts`, `lib/cache.ts`, `tests/cache.test.ts`

**Interfaces — Produces:**
- `getDb(): Promise<Db>` — module/global singleton `MongoClient` (`serverSelectionTimeoutMS: 3000`); ensures TTL index `{expiresAt:1}, {expireAfterSeconds:0}` on `api_cache` once.
- `cached<T>(key: string, ttlSeconds: number, fn: () => Promise<T>): Promise<T>`
- `cachedList<T>(key: string, ttlSeconds: number, fn: () => Promise<T[]>, chunkSize = 1000): Promise<T[]>` — stores `key:manifest` (`{count, chunks}`) + `key:chunk:N` docs.
- `logAvailability(entry: { name: string; tlds: string[]; results: unknown; checkedAt: Date }): Promise<void>` — swallows errors.

- [ ] **Step 1: Tests** (inject a fake db via `vi.mock("@/lib/mongo")`):
  - hit returns stored value, `fn` not called; miss calls `fn` once and upserts with `expiresAt ≈ now+ttl`.
  - `getDb` rejects ⇒ `cached` still returns `fn()` result (Review Focus 4).
  - `cachedList` with 2500 items writes 3 chunks and reads them back in order.
- [ ] **Step 2–4:** fail → implement → pass.
- [ ] **Step 5:** Commit `feat: Mongo cache with graceful fallback`.

### Task 7: Merge

**Files:** `lib/types.ts`, `lib/merge.ts`, `tests/merge.test.ts`

**Interfaces — Produces:**
```ts
export type DomainRow = {
  domain: string;
  resellerExpiry?: string; deletionDate?: string; resellerStatus?: string;
  whmcsDomainDue?: string; whmcsStatus?: string;
  ownerName?: string; phone?: string; email?: string;
  hostingPackage?: string; hostingDue?: string;
  inReseller: boolean; inWhmcs: boolean; externalRegistrar: boolean;
};
export function mergeRows(input: {
  reseller: ResellerOrder[]; whmcsDomains: WhmcsDomain[]; products: WhmcsProduct[];
  clients: Map<number, WhmcsClient>; deletionDates?: Map<string, string>;
  whmcsOnlyRange?: { start: number; end: number };
}): DomainRow[]
export function isExternalRegistrar(registrar?: string): boolean // false for empty or /resellerclub|logicboxes|netearthone|resellerone/i
```

Rules: join on `normalizeDomain`. Every reseller order yields a row. WHMCS domains not in reseller are added only if `nextDueDate` is within `whmcsOnlyRange` (when given). If several WHMCS domains match, prefer status `Active`, then latest `nextDueDate`. Hosting: products with matching domain; prefer `Active`, then latest `nextDueDate`. Output sorted by `resellerExpiry ?? whmcsDomainDue` ascending.

- [ ] **Step 1: Tests:**
  - matched domain (`Foo.com` in WHMCS vs `foo.com` reseller) → one row, both flags true, owner/phone/email from client map, hosting from Active product over Terminated.
  - reseller-only → `inWhmcs:false`, whmcs fields undefined.
  - WHMCS-only with due date inside range → included, `inReseller:false`; outside range → excluded.
  - WHMCS-only with registrar `"btcl"` → `externalRegistrar:true`; with `"resellerclub"` → false.
- [ ] **Step 2–4:** fail → implement → pass.
- [ ] **Step 5:** Commit `feat: merge reseller and WHMCS rows`.

### Task 8: Services + API routes

**Files:** `lib/services/expiring.ts`, `lib/services/lookup.ts`, `app/api/availability/route.ts`, `app/api/expiring/route.ts`, `app/api/domain/route.ts`, `tests/services.test.ts`

**Interfaces:**
- Produces:
  - `getExpiring(start: number, end: number): Promise<{ rows: DomainRow[]; warnings: string[] }>` — `searchByExpiry` cached `reseller:expiry:${start}:${end}`; `getAllDomains`/`getAllProducts` via `cachedList` keys `whmcs:domains` / `whmcs:products`; client details `cached("whmcs:client:"+id)` with `mapLimit` 5 for distinct clientIds; deletion dates `cached("reseller:order:"+id)` with `mapLimit` 5. Each upstream wrapped so a failure becomes a `warnings` entry (`"WHMCS unavailable: <message> — showing reseller data only"` / `"Reseller unavailable: <message> — showing WHMCS data only"`); if both fail, throw.
  - `lookupDomain(q: string): Promise<{ rows: DomainRow[]; warnings: string[] }>` — uncached `findByDomain` + `getDomain` + `getProductsByDomain` + client details.
  - Routes (all `export const runtime = "nodejs"; export const dynamic = "force-dynamic"`):
    - `GET /api/availability?name=&tlds=` → `{ results }`; 400 `{error}` on invalid name (`/^[a-z0-9-]{1,63}$/` after `splitNameAndTld`; typed TLD is added to tlds) or TLD outside allow-list `["com","net","org","info","biz","xyz","io","co","com.bd","net.bd","org.bd","bd"]`; calls `logAvailability`.
    - `GET /api/expiring?start=&end=` → `getExpiring`; 400 if missing, `end < start`, or span > 366 days.
    - `GET /api/domain?q=` → `lookupDomain(normalizeDomain(q))`; 400 if empty.
    - Upstream errors ⇒ 502 `{ error: message }`; never include env values.
- [ ] **Step 1: Tests** (mock wrappers + cache passthrough):
  - `getExpiring` when `getAllDomains` throws → resolves with reseller rows (`inWhmcs:false`) and one warning starting `WHMCS unavailable`.
  - both upstreams throw → rejects.
  - client details fetched once per distinct clientId.
  - availability route: `name=Foo.COM&tlds=net` → calls `checkAvailability("foo", ["net","com"])`; `tlds=museum` → 400.
- [ ] **Step 2–4:** fail → implement → pass.
- [ ] **Step 5:** With real `.env`, `npm run dev` and `curl "localhost:3000/api/expiring?start=…&end=…"` (this month from `monthRange`) returns rows; `curl` availability for a known domain returns `regthroughus`.
- [ ] **Step 6:** Commit `feat: domain API routes`.

### Task 9: Availability UI

**Files:** `components/status-badge.tsx`, `components/availability-checker.tsx`, `app/page.tsx` (fill `availability` tab)

**Interfaces — Produces:** `<StatusBadge kind="available"|"regthroughus"|"regthroughothers"|"unknown"|"notInReseller"|"notInWhmcs"|"externalRegistrar"|"whmcsStatus" label?: string />` — each kind has icon + text: `Available`, `Registered through us`, `Registered elsewhere`, `Unknown`, `Not found in Reseller`, `Not found in WHMCS`, `External registrar`; colours from `--success`, primary, `--warning`, muted, destructive outline.

- [ ] **Step 1:** Build form: labelled Input (`Domain name`), TLD multi-select (Popover + Command with checkboxes; default `com, net, org, com.bd`; selected shown as removable chips), `Check` button (disabled + spinner while loading; Enter submits). Results grid of Card rows `foo.com  [badge]`, skeletons while loading, sonner error toast on non-2xx with server `error` text.
- [ ] **Step 2:** Verify in browser (light & dark): `foo.COM` → checks `foo` with `.com` included; keyboard-only flow works; badge text readable at 4.5:1.
- [ ] **Step 3:** Commit `feat: availability checker UI`.

### Task 10: Expiring table, filters, CSV

**Files:** `lib/csv.ts`, `tests/csv.test.ts`, `components/expiring/expiring-panel.tsx`, `expiring-filters.tsx`, `expiring-table.tsx`, `columns.tsx`, `app/page.tsx` (fill `expiring` tab)

**Interfaces:**
- `toCsv(rows: DomainRow[]): string` — BOM `﻿`, CRLF, headers exactly `Domain,Reseller Expiry,Deletion Date,WHMCS Domain Due,Owner,Phone,Email,Hosting Package,Hosting Due,Status`; dates via `formatDhaka`; Status = badge labels joined by `; `; RFC 4180 quoting.
- `downloadCsv(filename: string, csv: string): void` (browser Blob). Filename `expiring-domains-YYYY-MM.csv` or `-YYYY-MM-DD_to_YYYY-MM-DD.csv` or `domain-search-<q>.csv`.
- Filters state: `{ year: number; month: number; custom: boolean; range?: { from: Date; to?: Date }; statuses: string[] }`; year options `dhakaNow().year - 3 … + 3`.

- [ ] **Step 1: CSV tests:** owner `Rahman, "Ltd"` → `"Rahman, ""Ltd"""`; string starts with `﻿`; Bangla `রহিম` preserved; missing dates → `—`.
- [ ] **Step 2–4:** fail → implement `lib/csv.ts` → pass.
- [ ] **Step 5:** Filters: Year/Month Selects (disabled when custom on), `Custom range` Switch revealing Popover + `Calendar mode="range" numberOfMonths={2}`, WHMCS status multi-select (defaults from Global Constraints), search Input + `Search` button + `Clear` (returns to date view). Fetch on filter change (range only once both ends picked); search calls `/api/domain`.
- [ ] **Step 6:** Table: TanStack with columns in spec order; sortable headers as buttons with `aria-sort`; date cells `tabular-nums`, rendered with `formatDhaka`; status cell shows `StatusBadge`s (notInReseller / notInWhmcs / externalRegistrar instead of notInReseller / WHMCS status). Status filter applies client-side (rows with `inWhmcs:false` always kept). Pagination 25 default, sizes 10/25/50/100, "Showing x–y of n". 8 skeleton rows while loading; empty state card "No domains expire in this period" (or "No match for <q>"); `warnings` shown as a dismissible amber notice above the table plus a toast; errors as toasts. Table container scrolls horizontally on small screens. `Export CSV` exports the sorted + filtered rows across all pages; disabled when empty.
- [ ] **Step 7:** Verify in browser: default loads current Dhaka month; switching month refetches; custom range overrides; sort by Reseller Expiry asc/desc; CSV opens in Excel with correct columns.
- [ ] **Step 8:** Commit `feat: expiring domains table with filters and CSV export`.

### Task 11: cPanel deployment + README

**Files:** `server.js`, `scripts/package-cpanel.mjs`, `README.md`, `package.json` (script `build:cpanel`)

**Interfaces — Produces:** `npm run build:cpanel` → `npm run build` then copies `.next/static` → `.next/standalone/.next/static` and `public` → `.next/standalone/public`, and writes `server.js` into `.next/standalone` (Passenger startup file that sets `process.env.PORT ??= "3000"`, `HOSTNAME = "0.0.0.0"` and requires the standalone `server.js` renamed to `next-server.js`).

- [ ] **Step 1:** Implement script; run `npm run build:cpanel`; `cd .next/standalone && PORT=3005 node server.js` serves the page and `/api/availability` responds (400 without params).
- [ ] **Step 2:** README: features, prerequisites (Node ≥ 20.9, MongoDB Atlas URI, WHMCS API credentials with the cPanel server IP on WHMCS's API IP allow-list, reseller API key with the server IP allow-listed in the reseller panel), local dev (`cp .env.example .env`, `npm i`, `npm run dev`, `npm test`), cPanel deploy (build:cpanel, upload `.next/standalone` contents to the app root, Setup Node.js App: Node version, app root, startup file `server.js`, env vars, restart), cache behaviour (1h; restart doesn't clear; delete `api_cache` docs to force refresh), timezone note.
- [ ] **Step 3:** Run `npm test` and `npm run build` → both green.
- [ ] **Step 4:** Commit `docs: README and cPanel packaging`.
