import { protectedCompanyFacts } from "@/features/company-content/protected-content";
import type {
  CompanyArticle,
  CompanyInfoRow,
  CompanyProcessStep,
  CompanyService,
  CompanyWebsiteContent,
} from "@/features/company-content/types";

export interface HomepageServiceViewModel extends CompanyService {
  bookingHref: string;
  bookingLabel: string;
}

export interface HomepageOperationalRow extends CompanyInfoRow {
  authoritative: boolean;
}

export interface HomepageContentViewModel {
  hero: CompanyWebsiteContent["hero"];
  operationalRows: HomepageOperationalRow[];
  servicesIntro: CompanyWebsiteContent["servicesIntro"];
  featuredService: HomepageServiceViewModel | null;
  supportingServices: HomepageServiceViewModel[];
  processSteps: CompanyProcessStep[];
  articlesIntro: CompanyWebsiteContent["articlesIntro"];
  articles: CompanyArticle[];
  footerText: string;
}

function getServiceBookingLink(service: CompanyService): Pick<
  HomepageServiceViewModel,
  "bookingHref" | "bookingLabel"
> {
  if (service.icon === "airport") {
    return { bookingHref: "/booking?preset=airport", bookingLabel: "Plan an airport trip" };
  }

  if (service.icon === "accessible") {
    return {
      bookingHref: "/booking?preset=accessible",
      bookingLabel: "Request accessible travel",
    };
  }

  if (service.icon === "corporate") {
    return { bookingHref: "/booking?preset=later", bookingLabel: "Plan a later pickup" };
  }

  return { bookingHref: "/booking", bookingLabel: "Plan this journey" };
}

function toServiceViewModel(service: CompanyService): HomepageServiceViewModel {
  return { ...service, ...getServiceBookingLink(service) };
}

export function createHomepageContentViewModel(
  website: CompanyWebsiteContent,
): HomepageContentViewModel {
  const publishedServices = website.services.filter((service) => service.published);
  const featuredIndex = publishedServices.findIndex((service) => service.icon === "airport");
  const resolvedFeaturedIndex = featuredIndex >= 0 ? featuredIndex : 0;
  const featuredService = publishedServices[resolvedFeaturedIndex] ?? null;

  return {
    hero: website.hero,
    operationalRows: [
      ...website.infoRows.map((row) => ({ ...row, authoritative: false })),
      {
        id: "protected-bsp-licence",
        label: "Licence",
        value: `${protectedCompanyFacts.bspLicenceStatement} · ${protectedCompanyFacts.bspLicenceNumber}`,
        authoritative: true,
      },
    ],
    servicesIntro: website.servicesIntro,
    featuredService: featuredService ? toServiceViewModel(featuredService) : null,
    supportingServices: publishedServices
      .filter((_, index) => index !== resolvedFeaturedIndex)
      .map(toServiceViewModel),
    processSteps: website.processSteps,
    articlesIntro: website.articlesIntro,
    articles: website.articles.filter((article) => article.published),
    footerText: website.footerText,
  };
}
