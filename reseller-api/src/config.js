import { existsSync } from "node:fs";

/** Loads .env (if present) into process.env without overriding values already set. */
export function loadEnvFile(path = ".env") {
  if (existsSync(path) && typeof process.loadEnvFile === "function") process.loadEnvFile(path);
}

const url = (value, fallback, name, errors) => {
  const v = (value || fallback).trim().replace(/\/+$/, "");
  if (!/^https?:\/\/\S+$/.test(v)) errors.push(`${name} must be a full http(s) URL`);
  return v;
};

const number = (value, fallback, name, errors) => {
  if (value === undefined || value.trim() === "") return fallback;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) errors.push(`${name} must be a non-negative number`);
  return n;
};

/** Validated configuration. Throws one error listing every problem. */
export function readConfig(env = process.env) {
  const errors = [];
  const required = (name) => {
    const v = env[name]?.trim();
    if (!v) errors.push(`${name} is required`);
    return v ?? "";
  };

  const config = {
    authUserId: required("RESELLER_AUTH_USERID"),
    apiKey: required("RESELLER_API_KEY"),
    // Optional: when empty, the API is open (protect it at the server, see README → Access).
    accessKey: env.API_ACCESS_KEY?.trim() ?? "",
    baseUrl: url(env.RESELLER_BASE_URL, "https://httpapi.com/api", "RESELLER_BASE_URL", errors),
    domainCheckUrl: url(env.RESELLER_DOMAINCHECK_URL, "https://domaincheck.httpapi.com/api", "RESELLER_DOMAINCHECK_URL", errors),
    port: number(env.PORT, 4000, "PORT", errors),
    pricing: {
      markupPercent: number(env.PRICE_MARKUP_PERCENT, 30, "PRICE_MARKUP_PERCENT", errors),
      usdToBdt: number(env.USD_TO_BDT_RATE, 130, "USD_TO_BDT_RATE", errors),
    },
    // Also accept ?key=… in the URL (handy for browser testing; the key then shows up in history and logs).
    allowKeyInQuery: (env.ALLOW_KEY_IN_QUERY ?? "").trim().toLowerCase() === "true",
    corsOrigins: (env.CORS_ORIGINS ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  };

  if (config.accessKey && config.accessKey.length < 16) errors.push("API_ACCESS_KEY must be at least 16 characters");
  if (errors.length) throw new Error(`Invalid configuration (see .env.example):\n  - ${errors.join("\n  - ")}`);
  return config;
}
