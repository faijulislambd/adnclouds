import "server-only";
import { z } from "zod";

const required = z.string().trim().min(1);
const withDefault = (value: string) =>
  z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v.replace(/\/+$/, "") : value))
    .pipe(z.url({ protocol: /^https?$/, error: "must be a full http(s) URL" }));

/** Optional non-negative number with a default. */
const number = (fallback: number) =>
  z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? Number(v) : fallback))
    .pipe(z.number().finite().nonnegative());

const schema = z.object({
  RESELLER_AUTH_USERID: required,
  RESELLER_API_KEY: required,
  RESELLER_BASE_URL: withDefault("https://httpapi.com/api"),
  RESELLER_DOMAINCHECK_URL: withDefault("https://domaincheck.httpapi.com/api"),
  WHMCS_URL: withDefault("https://portal.adndiginet.com/includes/api.php"),
  WHMCS_IDENTIFIER: required,
  WHMCS_SECRET: required,
  MONGODB_URI: required,
  PRICE_MARKUP_PERCENT: number(30),
  USD_TO_BDT_RATE: number(130),
});

export type Env = z.infer<typeof schema>;

let cachedEnv: Env | undefined;

/** Validated server environment. Throws naming every missing variable. */
export function getEnv(): Env {
  if (cachedEnv) return cachedEnv;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const keys = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
    throw new Error(`Missing environment variable(s): ${keys.join(", ")}. See .env.example.`);
  }
  cachedEnv = parsed.data;
  return cachedEnv;
}
