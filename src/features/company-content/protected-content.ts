import { businessInfo } from "@/features/company-content/business-info";

function joinPresent(values: Array<string | null>, separator = "\n") {
  return values.filter((value): value is string => Boolean(value)).join(separator);
}

/**
 * Facts that are authoritative in code and must not be overwritten by CMS
 * presentation content.
 */
export const protectedCompanyFacts = {
  businessName: businessInfo.name,
  operator: businessInfo.operator,
  abn: businessInfo.abn,
  bspLicenceNumber: businessInfo.bspLicenceNumber,
  bspLicenceStatement: businessInfo.bspLicenceStatement,
  phone: businessInfo.phone,
  phoneDisplay: businessInfo.phoneDisplay,
  email: businessInfo.email,
  address: businessInfo.address,
  serviceArea: businessInfo.serviceArea,
} as const;

export const businessDetailsSummary = joinPresent(
  [
    businessInfo.name,
    businessInfo.operator ? `operated by ${businessInfo.operator}` : null,
    businessInfo.abn ? `ABN ${businessInfo.abn}` : null,
    `${businessInfo.bspLicenceStatement}, BSP Licence No: ${businessInfo.bspLicenceNumber}`,
    businessInfo.address,
  ],
  ", ",
);

export const businessDetailsBody = joinPresent([
  `Business name: ${businessInfo.name}`,
  businessInfo.operator ? `Operated by: ${businessInfo.operator}` : null,
  businessInfo.abn ? `ABN: ${businessInfo.abn}` : null,
  businessInfo.bspLicenceStatement,
  `BSP Licence No: ${businessInfo.bspLicenceNumber}`,
  `Address: ${businessInfo.address}`,
  `Service area: ${businessInfo.serviceArea}`,
]);

export const PROTECTED_LEGAL_SECTION_IDS = [
  "business-details",
  "who-we-are",
  "collection-statement",
  "information-we-collect",
  "google-ads",
  "analytics-measurement",
  "analytics-storage",
  "cookies-local-storage",
  "fares-payment",
] as const;
