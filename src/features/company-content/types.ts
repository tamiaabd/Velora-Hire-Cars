export const COMPANY_CONTENT_COLLECTION = "websiteContent";
export const COMPANY_CONTENT_DOCUMENT_ID = "main";

export type CompanyWebsiteSection = "top" | "services" | "articles";

export const SERVICE_ICON_VALUES = [
  "airport",
  "fare",
  "route",
  "dispatch",
  "passengers",
  "local",
  "maxi",
  "accessible",
  "corporate",
] as const;

export type ServiceIcon = (typeof SERVICE_ICON_VALUES)[number];

export const PROCESS_ICON_VALUES = ["route", "calendar", "check"] as const;

export type ProcessIcon = (typeof PROCESS_ICON_VALUES)[number];

export type CompanyLegalPageKey =
  | "about"
  | "privacy"
  | "terms"
  | "fare"
  | "payment"
  | "cookies"
  | "refund"
  | "cancellation"
  | "driverBehaviour";

export interface CompanyHeroContent {
  eyebrow: string;
  title: string;
  description: string;
  primaryActionLabel: string;
  secondaryActionLabel: string;
}

export interface CompanyInfoRow {
  id: string;
  label: string;
  value: string;
}

export interface CompanySectionIntro {
  eyebrow: string;
  title: string;
  description: string;
}

export interface CompanyService {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  metric: string;
  icon: ServiceIcon;
  published: boolean;
}

export interface CompanyProcessStep {
  id: string;
  label: string;
  title: string;
  text: string;
  icon: ProcessIcon;
}

export interface CompanyArticle {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  excerpt: string;
  body: string;
  published: boolean;
}

export interface EditableContentSection {
  id: string;
  heading: string;
  body: string;
}

export interface EditablePageContent {
  title: string;
  eyebrow: string;
  updated: string;
  imageUrl: string;
  imageAlt: string;
  sections: EditableContentSection[];
}

export interface CompanyWebsiteContent {
  hero: CompanyHeroContent;
  infoRows: CompanyInfoRow[];
  servicesIntro: CompanySectionIntro;
  services: CompanyService[];
  processSteps: CompanyProcessStep[];
  articlesIntro: CompanySectionIntro;
  articles: CompanyArticle[];
  footerText: string;
}

export interface CompanyContent {
  website: CompanyWebsiteContent;
  pages: Record<CompanyLegalPageKey, EditablePageContent>;
}
