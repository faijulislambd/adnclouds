/** One merged row of the expiring-domains table. Dates are ISO strings. */
export type DomainRow = {
  domain: string;
  resellerExpiry?: string;
  resellerStatus?: string;
  whmcsDomainDue?: string;
  whmcsStatus?: string;
  invoiceId?: number;
  invoiceNumber?: string;
  invoiceStatus?: string;
  ownerName?: string;
  company?: string;
  phone?: string;
  email?: string;
  hostingPackage?: string;
  hostingDue?: string;
  hostingStatus?: string;
  inReseller: boolean;
  inWhmcs: boolean;
  externalRegistrar: boolean;
};

export type RowsResponse = { rows: DomainRow[]; warnings: string[] };
