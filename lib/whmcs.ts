import "server-only";
import { mapLimit } from "@/lib/concurrency";
import { parseWhmcsDate } from "@/lib/dates";
import { normalizeDomain } from "@/lib/domain";
import { getEnv } from "@/lib/env";
import { fetchWithRetry, UpstreamError } from "@/lib/http";

export type WhmcsDomain = {
  id: number;
  clientId: number;
  domain: string;
  nextDueDate?: string;
  expiryDate?: string;
  status: string;
  registrar?: string;
};

export type WhmcsProduct = {
  id: number;
  clientId: number;
  domain: string;
  name: string;
  status: string;
  nextDueDate?: string;
};

export type WhmcsClient = { id: number; name: string; company?: string; phone?: string; email?: string };

const PAGE_SIZE = 250;
const PAGE_CONCURRENCY = 4;

type Raw = Record<string, unknown>;

/** POST an API action (form-encoded, JSON response, no cookies). */
export async function whmcsCall<T>(action: string, params: Record<string, string | number> = {}): Promise<T> {
  const env = getEnv();
  const body = new URLSearchParams({
    identifier: env.WHMCS_IDENTIFIER,
    secret: env.WHMCS_SECRET,
    action,
    responsetype: "json",
  });
  for (const [k, v] of Object.entries(params)) body.append(k, String(v));

  const res = await fetchWithRetry("whmcs", env.WHMCS_URL, {
    method: "POST",
    credentials: "omit",
    headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
    body: body.toString(),
  });

  let data: Raw;
  try {
    data = (await res.json()) as Raw;
  } catch {
    throw new UpstreamError("whmcs", "response was not valid JSON");
  }
  if (data?.result !== "success") {
    const message = typeof data?.message === "string" ? data.message : "request failed";
    throw new UpstreamError("whmcs", message);
  }
  return data as T;
}

const str = (v: unknown) => (v === null || v === undefined ? "" : String(v).trim());
const optional = (v: unknown) => str(v) || undefined;

/** WHMCS wraps lists as { domains: { domain: [...] } } or "" when empty. */
function listOf(data: Raw, outer: string, inner: string): Raw[] {
  const wrapper = data[outer];
  if (!wrapper || typeof wrapper !== "object") return [];
  const list = (wrapper as Raw)[inner];
  return Array.isArray(list) ? (list as Raw[]) : [];
}

const toDomain = (r: Raw): WhmcsDomain => ({
  id: Number(r.id),
  clientId: Number(r.userid),
  domain: normalizeDomain(str(r.domainname)),
  nextDueDate: parseWhmcsDate(str(r.nextduedate)),
  expiryDate: parseWhmcsDate(str(r.expirydate)),
  status: str(r.status),
  registrar: optional(r.registrar),
});

const toProduct = (r: Raw): WhmcsProduct => ({
  id: Number(r.id),
  clientId: Number(r.clientid),
  domain: normalizeDomain(str(r.domain)),
  name: str(r.name) || str(r.translated_name) || str(r.groupname),
  status: str(r.status),
  nextDueDate: parseWhmcsDate(str(r.nextduedate)),
});

/** Fetch every page of a list action: page 1 tells us totalresults. */
async function fetchAll<T>(action: string, outer: string, inner: string, map: (r: Raw) => T): Promise<T[]> {
  const first = await whmcsCall<Raw>(action, { limitstart: 0, limitnum: PAGE_SIZE });
  const total = Number(first.totalresults ?? 0);
  const starts: number[] = [];
  for (let s = PAGE_SIZE; s < total; s += PAGE_SIZE) starts.push(s);
  const rest = await mapLimit(starts, PAGE_CONCURRENCY, (limitstart) =>
    whmcsCall<Raw>(action, { limitstart, limitnum: PAGE_SIZE }),
  );
  return [first, ...rest].flatMap((page) => listOf(page, outer, inner).map(map));
}

export const getAllDomains = () => fetchAll("GetClientsDomains", "domains", "domain", toDomain);
export const getAllProducts = () => fetchAll("GetClientsProducts", "products", "product", toProduct);

export async function getDomain(domain: string): Promise<WhmcsDomain[]> {
  const data = await whmcsCall<Raw>("GetClientsDomains", { domain: normalizeDomain(domain), limitnum: PAGE_SIZE });
  return listOf(data, "domains", "domain").map(toDomain);
}

export async function getProductsByDomain(domain: string): Promise<WhmcsProduct[]> {
  const data = await whmcsCall<Raw>("GetClientsProducts", { domain: normalizeDomain(domain), limitnum: PAGE_SIZE });
  return listOf(data, "products", "product").map(toProduct);
}

export async function getClientDetails(clientId: number): Promise<WhmcsClient> {
  const data = await whmcsCall<Raw>("GetClientsDetails", { clientid: clientId, stats: "false" });
  const c = (data.client && typeof data.client === "object" ? data.client : data) as Raw;
  const fullName = [str(c.firstname), str(c.lastname)].filter(Boolean).join(" ");
  return {
    id: Number(c.id ?? c.userid ?? clientId),
    name: fullName || str(c.companyname) || str(c.fullname),
    company: optional(c.companyname),
    phone: optional(c.phonenumberformatted) ?? optional(c.phonenumber),
    email: optional(c.email),
  };
}

export type WhmcsInvoice = { id: number; number: string; status: string; dueDate?: string };
export type WhmcsInvoiceItem = { type: string; relId: number; description: string };

/** A client's most recent invoices (newest first). Needs the GetInvoices API permission. */
export async function getClientInvoices(clientId: number): Promise<WhmcsInvoice[]> {
  const data = await whmcsCall<Raw>("GetInvoices", { userid: clientId, limitnum: 100, orderby: "id", order: "desc" });
  return listOf(data, "invoices", "invoice").map((r) => ({
    id: Number(r.id),
    // invoicenum is only set when sequential invoice numbering is on; otherwise WHMCS shows the id.
    number: str(r.invoicenum) || str(r.id),
    status: str(r.status),
    dueDate: parseWhmcsDate(str(r.duedate)),
  }));
}

/** Line items of one invoice. Needs the GetInvoice API permission. */
export async function getInvoiceItems(invoiceId: number): Promise<WhmcsInvoiceItem[]> {
  const data = await whmcsCall<Raw>("GetInvoice", { invoiceid: invoiceId });
  return listOf(data, "items", "item").map((r) => ({ type: str(r.type), relId: Number(r.relid), description: str(r.description) }));
}
