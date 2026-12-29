# ADN Reseller API

A small, read-only REST API in front of the resell.biz / ResellerClub HTTP API. It keeps the reseller
credentials on the server, cleans up the reseller's response formats, and adds ADN's selling prices.

Use it from other ADN systems (server-to-server) to:

- check domain availability with selling prices in USD and BDT
- get the full price list
- list domains, or every domain expiring in a month or date range
- look up a domain, an order or a customer
- read the reseller account balance

It cannot register, renew, transfer or change anything. Every route is a `GET`.

## How it works

```
your frontend ──(plain paths)──▶ ADN Reseller API ──(auth-userid + api-key from .env)──▶ httpapi.com
```

1. A client calls a route such as `GET /v1/domains/expiring?month=2026-12`.
2. The service validates the query (and checks the optional access key, if one is set), and calls the matching reseller endpoint with
   `RESELLER_AUTH_USERID` and `RESELLER_API_KEY` from `.env`. The client never sees those.
3. The reseller's reply is turned into plain JSON. Unix timestamps become ISO dates, "true"/"false" strings
   become booleans, and numbered rows become arrays. Sensitive fields are removed: the domain transfer
   secret (`domsecret`), the customer PIN, and password fields.
4. Errors come back as `{ "error": "..." }` with a meaningful HTTP status (see [Errors](#errors)).

**Retries.** Network failures, rate limits (429) and reseller 5xx responses without an error message are
retried up to 3 times with backoff. Each attempt times out after 20 seconds.

**Price cache.** The price list is large, so it's cached in memory for 1 hour. Restart the service to
pick up a price change sooner. Nothing else is cached.

**Dates.** All dates you send (`2026-12-01`, `2026-12`) are calendar days in Bangladesh time (Asia/Dhaka,
UTC+6). Ranges include the whole last day. Dates in responses are ISO strings in UTC, for example
`2026-12-21T18:00:00.000Z` is 22 Dec 2026 00:00 in Dhaka.

## Setup

Requirements: Node.js 20.12 or newer.

```bash
cd reseller-api
npm install
cp .env.example .env     # then fill it in
npm start                # http://localhost:4000
```

`npm run dev` restarts on file changes. `npm test` runs the tests against a fake reseller API, so it
never touches the real account.

### .env

| Variable | Required | Default | Meaning |
|---|---|---|---|
| `RESELLER_AUTH_USERID` | yes | | Reseller ID (control panel → Settings → API) |
| `RESELLER_API_KEY` | yes | | Reseller API key |
| `API_ACCESS_KEY` | no | empty | Leave empty for open access (the frontend just calls paths). If set, clients must send it in `X-API-Key`; at least 16 characters |
| `RESELLER_BASE_URL` | no | `https://httpapi.com/api` | Reseller API base URL |
| `RESELLER_DOMAINCHECK_URL` | no | `https://domaincheck.httpapi.com/api` | Availability endpoint base URL |
| `PORT` | no | `4000` | Port to listen on (cPanel sets this itself) |
| `PRICE_MARKUP_PERCENT` | no | `30` | Added to the reseller cost price |
| `USD_TO_BDT_RATE` | no | `130` | BDT per USD |
| `ALLOW_KEY_IN_QUERY` | no | `false` | `true` also accepts the key as `?key=…` in the URL, so links open in a browser. Local testing only |
| `CORS_ORIGINS` | no | empty | Comma-separated browser origins allowed to call the API |

To generate an access key:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The service refuses to start, and lists every problem, if a required value is missing or invalid.

> **IP whitelisting.** ResellerClub only accepts API calls from whitelisted IPs. Add the IP of the server
> that runs this service in the reseller control panel (Settings → API), or calls fail with an
> authentication error.

## Access

By default (`API_ACCESS_KEY` empty) the API needs **no key**. The reseller ID and API key stay in the
backend `.env`; the frontend only calls the paths, e.g.

```js
const res = await fetch("http://localhost:4000/v1/domains/expiring?month=2026-12");
const { domains } = await res.json();
```

The server prints a warning at start-up as a reminder that the API is open.

**Calling from a browser frontend.** If the frontend runs on a different address (e.g. `http://localhost:3000`),
allow it in `CORS_ORIGINS`, or set `CORS_ORIGINS=*` for any origin. Without that the browser blocks the reply.

**Protect it when it's online.** With no key, anyone who can reach the URL can read your domains, customers
(names, emails, phones), ADN's cost prices and the account balance. On a public server, do at least one of:

- keep the API off the public internet and call it only from your own backend;
- restrict access in cPanel (Directory Privacy password, or an IP allow-list);
- set `CORS_ORIGINS` to your frontend's address only (this stops other websites, not direct requests);
- set `API_ACCESS_KEY` and send it as `X-API-Key` from a backend.

**Optional access key.** If `API_ACCESS_KEY` is set, every `/v1` route needs `X-API-Key: <API_ACCESS_KEY>`
and returns `401` without it. `ALLOW_KEY_IN_QUERY=true` also accepts `?key=…` in the URL (for browser
testing; the key then lands in history and logs). `GET /health` is always open.

## Selling prices

Prices start from the reseller **cost price** for one year (`products/reseller-cost-price.json`):

- **USD** = cost × (1 + `PRICE_MARKUP_PERCENT` / 100), rounded **up** to the cent
- **BDT** = that USD figure × `USD_TO_BDT_RATE`, rounded **up** to a whole taka

Example for .com: cost $11.75 → $15.275 → **$15.28** → 15.28 × 130 = 1,986.4 → **৳1,987**.

## Routes

Base URL locally: `http://localhost:4000`. The examples assume no access key is set; if you set one, add
`-H "X-API-Key: <key>"` to each curl command.

| Route | What it returns |
|---|---|
| [`GET /health`](#get-health) | Liveness check, no key needed |
| [`GET /v1/availability`](#get-v1availability) | Availability for one name across TLDs (or all of them), with prices |
| [`GET /v1/tlds`](#get-v1tlds) | Every TLD the reseller account supports |
| [`GET /v1/prices`](#get-v1prices) | Cost and selling prices per TLD |
| [`GET /v1/domains`](#get-v1domains) | Domain orders, filtered and paged |
| [`GET /v1/domains/expiring`](#get-v1domainsexpiring) | Every domain expiring in a month or range |
| [`GET /v1/domains/:domain`](#get-v1domainsdomain) | Full details of one domain |
| [`GET /v1/orders/:orderId`](#get-v1ordersorderid) | Full details of one order |
| [`GET /v1/customers`](#get-v1customers) | Customers, filtered and paged |
| [`GET /v1/customers/:customerId`](#get-v1customerscustomerid) | One customer's details |
| [`GET /v1/balance`](#get-v1balance) | Reseller account balance |

### GET /health

```bash
curl http://localhost:4000/health
```

```json
{ "ok": true }
```

### GET /v1/availability

| Query | Required | Example | Notes |
|---|---|---|---|
| `name` | yes | `adndiginet` | The name **without** a TLD: letters, digits, hyphens |
| `tlds` | no | `com,net,co.in` | Comma-separated or repeated (`tlds=com&tlds=net`), up to 500. **Leave out (or `tlds=all`) to check every supported TLD** |
| `prices` | no | `false` | Leave out prices (faster on the first call after a restart) |

```bash
curl "http://localhost:4000/v1/availability?name=adndiginet&tlds=com,in,xyz"
```

```json
{
  "name": "adndiginet",
  "results": [
    { "domain": "adndiginet.com", "tld": "com", "status": "regthroughus", "productKey": "domcno",
      "price": { "action": "renew", "usd": 15.28, "bdt": 1987 } },
    { "domain": "adndiginet.in", "tld": "in", "status": "available", "productKey": "dotin",
      "price": { "action": "register", "usd": 13.86, "bdt": 1802 } },
    { "domain": "adndiginet.xyz", "tld": "xyz", "status": "regthroughothers", "productKey": "dotxyz",
      "price": { "action": "transfer", "usd": 17.26, "bdt": 2244 } }
  ],
  "warnings": []
}
```

`status` is one of:

| status | Meaning | Price shown |
|---|---|---|
| `available` | Can be registered | register |
| `regthroughus` | Registered in this reseller account | renew |
| `regthroughothers` | Registered with another registrar | transfer |
| `unknown` | The registry didn't answer | none |

Check every supported TLD (about 550; takes around 10 seconds):

```bash
curl "http://localhost:4000/v1/availability?name=adndiginet"
```

The response also has `count`, the number of results.

`price` is left out when the TLD has no price for that action. If the price list can't be loaded, the
availability results still come back and `warnings` explains why.

### GET /v1/tlds

Every TLD this reseller account can sell, taken from the reseller's product list (cached 1 hour), so new TLDs
appear automatically. Internationalised TLDs are in their `xn--` form (e.g. `xn--ngbc5azd` is شبكة).

| Query | Required | Example | Notes |
|---|---|---|---|
| `search` | no | `co` | Only TLDs containing this text |
| `prices` | no | `true` | Add the selling prices (register / renew / transfer) |

```bash
curl "http://localhost:4000/v1/tlds"
```

```json
{
  "count": 551,
  "tlds": [
    { "tld": "biz", "productKey": "dombiz" },
    { "tld": "info", "productKey": "dominfo" },
    { "tld": "com", "productKey": "domcno" }
  ]
}
```

With prices:

```bash
curl "http://localhost:4000/v1/tlds?prices=true&search=co"
```

```json
{
  "count": 57,
  "tlds": [
    { "tld": "co", "productKey": "dotco",
      "prices": { "register": { "usd": 37.6, "bdt": 4888 }, "renew": { "usd": 45.47, "bdt": 5912 }, "transfer": { "usd": 37.6, "bdt": 4888 } } }
  ]
}
```

A TLD without a listed price has no `prices` field.

### GET /v1/prices

| Query | Required | Example | Notes |
|---|---|---|---|
| `tlds` | no | `com,net` | Leave out for every TLD (about 550) |

```bash
curl "http://localhost:4000/v1/prices?tlds=com,zzz"
```

```json
{
  "currency": "USD",
  "markupPercent": 30,
  "usdToBdt": 130,
  "count": 1,
  "prices": {
    "com": {
      "productKey": "domcno",
      "costUsd": { "register": 11.75, "renew": 11.75, "transfer": 11.75 },
      "selling": {
        "register": { "usd": 15.28, "bdt": 1987 },
        "renew": { "usd": 15.28, "bdt": 1987 },
        "transfer": { "usd": 15.28, "bdt": 1987 }
      }
    }
  },
  "missing": ["zzz"]
}
```

`costUsd` is ADN's own cost. Don't pass it on to customers.

### GET /v1/domains

One page of domain orders. Every filter is optional.

| Query | Example | Notes |
|---|---|---|
| `page` | `2` | Default 1 |
| `limit` | `100` | 10–500, default 100 |
| `status` | `Active` | Order status, e.g. `Active`, `InActive`, `Suspended`, `Deleted`, `Archived`. An unknown status returns no rows |
| `customerId` | `24512345` | Only this customer's domains |
| `name` | `example.com` | Domain name filter |
| `expiryMonth` | `2026-12` | Expiring in this month |
| `expiryFrom` + `expiryTo` | `2026-12-01`, `2026-12-31` | Expiring in this range (max one year) |
| `createdFrom` + `createdTo` | `2026-01-01`, `2026-01-31` | Created in this range |

```bash
curl "http://localhost:4000/v1/domains?status=Active&limit=50&page=1"
```

```json
{
  "total": 221,
  "page": 1,
  "limit": 50,
  "domains": [
    {
      "orderId": "98765432",
      "domain": "example.com",
      "customerId": "24512345",
      "status": "Active",
      "expiresAt": "2026-12-21T18:00:00.000Z",
      "createdAt": "2019-12-22T05:10:00.000Z",
      "autoRenew": false,
      "privacyProtection": false,
      "locks": { "reseller": false, "customer": true, "transfer": true },
      "productKey": "domcno",
      "productName": "Domain Registration"
    }
  ]
}
```

`total` is the number of matching orders across all pages.

### GET /v1/domains/expiring

Every domain whose registry expiry falls in the period, across all pages, soonest first.

| Query | Required | Example |
|---|---|---|
| `month` | one of `month` or `from`+`to` | `2026-12` |
| `from` + `to` | | `2026-12-01`, `2026-12-31` (max one year) |
| `status` | no | `Active` |

```bash
curl "http://localhost:4000/v1/domains/expiring?month=2026-12"
```

```json
{
  "from": "2026-11-30T18:00:00.000Z",
  "to": "2026-12-31T17:59:59.000Z",
  "count": 5,
  "domains": [ { "orderId": "…", "domain": "…", "expiresAt": "…", "…": "same fields as /v1/domains" } ]
}
```

This is the **registry** expiry from the reseller. It can differ from the WHMCS due date, for example when a
domain is registered for several years but billed yearly.

### GET /v1/domains/:domain

The reseller's full details for one domain in this account: order id, status, dates, name servers, contacts,
locks and so on. The field names are the reseller's own.

```bash
curl "http://localhost:4000/v1/domains/example.com"
```

```json
{ "domain": "example.com", "details": { "orderid": "98765432", "currentstatus": "Active", "endtime": "1766340000", "ns1": "…", "…": "…" } }
```

Returns `404` if the domain isn't in this reseller account.

### GET /v1/orders/:orderId

Same details as above, looked up by order id.

```bash
curl "http://localhost:4000/v1/orders/98765432"
```

Returns `404` if the order doesn't exist or belongs to another reseller.

### GET /v1/customers

| Query | Example | Notes |
|---|---|---|
| `page`, `limit` | `1`, `100` | As for `/v1/domains` |
| `name` | `Rahim` | Customer name |
| `email` | `rahim@example.com` | Login email |
| `company` | `Example Ltd` | Company name |
| `status` | `Active` | Customer status |

```bash
curl "http://localhost:4000/v1/customers?name=Rahim"
```

```json
{
  "total": 1,
  "page": 1,
  "limit": 100,
  "customers": [
    { "customerId": "24512345", "name": "Rahim Uddin", "company": "Example Ltd", "email": "rahim@example.com",
      "phone": "880 1711000000", "city": "Dhaka", "country": "BD", "status": "Active", "totalReceipts": 120.5 }
  ]
}
```

Empty fields are left out.

### GET /v1/customers/:customerId

The reseller's full customer record (address, phone, email, company, status…), without the customer's PIN.

```bash
curl "http://localhost:4000/v1/customers/24512345"
```

Returns `404` if the customer doesn't exist or belongs to another reseller.

### GET /v1/balance

```bash
curl "http://localhost:4000/v1/balance"
```

```json
{ "currency": "USD", "balance": 120.5, "lockedBalance": 0 }
```

## Errors

Every error is JSON:

```json
{ "error": "month must look like 2026-12" }
```

| Status | When |
|---|---|
| `400` | Bad or missing query value |
| `401` | An access key is set and the request's `X-API-Key` is missing or wrong |
| `404` | Unknown route, or the domain / order / customer isn't in this reseller account |
| `500` | Bug in this service (details are in the server log only) |
| `502` | The reseller API returned an error, e.g. bad credentials or an IP that isn't whitelisted |
| `504` | The reseller API couldn't be reached or timed out |

Reseller messages are passed on with credentials masked (`api-key=***`).

## Deploying on cPanel (Setup Node.js App)

1. Upload the `reseller-api` folder (without `node_modules` and `.env`) to the server, for example
   `~/reseller-api`.
2. In cPanel → **Setup Node.js App** → **Create Application**:
   - Node.js version: 20 or newer
   - Application root: `reseller-api`
   - Application URL: the (sub)domain to serve it on, e.g. `api.example.com`
   - Application startup file: `app.cjs` (a small CommonJS starter; Passenger loads apps with `require()`)
3. Create `~/reseller-api/.env` with the values above (File Manager or SSH). Don't set `PORT`: Passenger
   provides it.
4. Click **Run NPM Install**, then **Restart**.
5. Whitelist the server's IP in the reseller control panel (Settings → API).
6. Check `https://api.example.com/health`, then a `/v1` route with your key.

Serve it over HTTPS only, so the access key isn't sent in clear text.

## Project layout

```
app.cjs           cPanel/Passenger startup file (loads src/server.js)
src/server.js     entry point: loads .env, validates config, starts the server
src/app.js        Express app: auth, routes, input validation, error handling
src/reseller.js   reseller API client: retries, timeouts, redaction, response clean-up, price cache
src/pricing.js    cost table and selling-price maths
src/dates.js      Dhaka date ranges → unix seconds
src/config.js     .env loading and validation
test/             node:test suites with a fake reseller API
```

## Adding a route

1. Add a method to `createResellerClient` in `src/reseller.js` that calls the reseller endpoint with
   `get(path, params)`, and run the result through `stripSensitive` if it can contain contact data.
2. Add a `v1.get(...)` handler in `src/app.js`. Validate every query value and throw `BadRequest` for bad
   input.
3. Add a test in `test/routes.test.js` with a fake response for the new reseller path.
4. Document it in this README.

Keep the service read-only unless there's a deliberate decision otherwise: a write route would let anyone
with the access key spend the reseller balance.
