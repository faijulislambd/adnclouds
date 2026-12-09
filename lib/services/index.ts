import "server-only";
import { cached, cachedList, logAvailability } from "@/lib/cache";
import { getEnv } from "@/lib/env";
import * as reseller from "@/lib/reseller";
import { createAvailabilityService } from "@/lib/services/availability";
import { CACHE_TTL, createExpiringService } from "@/lib/services/expiring";
import { createLookupService } from "@/lib/services/lookup";
import * as whmcs from "@/lib/whmcs";

export const checkDomainAvailability = createAvailabilityService({
  checkAvailability: reseller.checkAvailability,
  logAvailability,
  getCostPrices: () => cached("reseller:domain-cost-prices", CACHE_TTL, reseller.getDomainCostPrices),
  pricing: () => {
    const env = getEnv();
    return { markupPercent: env.PRICE_MARKUP_PERCENT, usdToBdt: env.USD_TO_BDT_RATE };
  },
});

export const getExpiring = createExpiringService({
  cached,
  cachedList,
  searchByExpiry: reseller.searchByExpiry,
  getAllDomains: whmcs.getAllDomains,
  getAllProducts: whmcs.getAllProducts,
  getClientDetails: whmcs.getClientDetails,
  getOrderDetails: reseller.getOrderDetails,
  extractDeletionDate: reseller.extractDeletionDate,
  findByDomain: reseller.findByDomain,
});

export const lookupDomain = createLookupService({
  findByDomain: reseller.findByDomain,
  getDomain: whmcs.getDomain,
  getProductsByDomain: whmcs.getProductsByDomain,
  getClientDetails: whmcs.getClientDetails,
  getOrderDetails: reseller.getOrderDetails,
  extractDeletionDate: reseller.extractDeletionDate,
});

