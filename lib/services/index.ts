import "server-only";
import { cached, cachedList, logAvailability } from "@/lib/cache";
import * as reseller from "@/lib/reseller";
import { createAvailabilityService } from "@/lib/services/availability";
import { createExpiringService } from "@/lib/services/expiring";
import { createLookupService } from "@/lib/services/lookup";
import * as whmcs from "@/lib/whmcs";

export const checkDomainAvailability = createAvailabilityService({
  checkAvailability: reseller.checkAvailability,
  logAvailability,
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
