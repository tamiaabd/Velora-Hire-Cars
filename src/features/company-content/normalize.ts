import { defaultCompanyContent } from "@/features/company-content/defaults/company-content";
import { PROTECTED_LEGAL_SECTION_IDS } from "@/features/company-content/protected-content";
import {
  PROCESS_ICON_VALUES,
  SERVICE_ICON_VALUES,
  type CompanyArticle,
  type CompanyContent,
  type CompanyHeroContent,
  type CompanyInfoRow,
  type CompanyProcessStep,
  type CompanySectionIntro,
  type CompanyService,
  type CompanyWebsiteContent,
  type EditableContentSection,
  type EditablePageContent,
  type ProcessIcon,
  type ServiceIcon,
} from "@/features/company-content/types";

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asString(value: unknown, fallback: string) {
  return typeof value === "string" ? value : fallback;
}

function asBoolean(value: unknown, fallback: boolean) {
  return typeof value === "boolean" ? value : fallback;
}

function asServiceIcon(value: unknown, fallback: ServiceIcon): ServiceIcon {
  return typeof value === "string" && SERVICE_ICON_VALUES.includes(value as ServiceIcon)
    ? (value as ServiceIcon)
    : fallback;
}

function asProcessIcon(value: unknown, fallback: ProcessIcon): ProcessIcon {
  return typeof value === "string" && PROCESS_ICON_VALUES.includes(value as ProcessIcon)
    ? (value as ProcessIcon)
    : fallback;
}

function normalizeHero(value: unknown, fallback: CompanyHeroContent): CompanyHeroContent {
  const record = asRecord(value);

  return {
    eyebrow: asString(record.eyebrow, fallback.eyebrow),
    title: asString(record.title, fallback.title),
    description: asString(record.description, fallback.description),
    primaryActionLabel: asString(record.primaryActionLabel, fallback.primaryActionLabel),
    secondaryActionLabel: asString(record.secondaryActionLabel, fallback.secondaryActionLabel),
  };
}

function normalizeInfoRows(value: unknown, fallback: CompanyInfoRow[]): CompanyInfoRow[] {
  const source = Array.isArray(value) && value.length > 0 ? value : fallback;

  return source.map((item, index) => {
    const record = asRecord(item);
    const fallbackItem = fallback[index] ?? fallback[0];

    return {
      id: asString(record.id, fallbackItem.id),
      label: asString(record.label, fallbackItem.label),
      value: asString(record.value, fallbackItem.value),
    };
  });
}

function normalizeIntro(value: unknown, fallback: CompanySectionIntro): CompanySectionIntro {
  const record = asRecord(value);

  return {
    eyebrow: asString(record.eyebrow, fallback.eyebrow),
    title: asString(record.title, fallback.title),
    description: asString(record.description, fallback.description),
  };
}

function normalizeServices(value: unknown, fallback: CompanyService[]): CompanyService[] {
  const source = Array.isArray(value) && value.length > 0 ? value : fallback;

  return source.map((item, index) => {
    const record = asRecord(item);
    const fallbackItem = fallback[index] ?? fallback[0];

    return {
      id: asString(record.id, fallbackItem.id),
      title: asString(record.title, fallbackItem.title),
      eyebrow: asString(record.eyebrow, fallbackItem.eyebrow),
      description: asString(record.description, fallbackItem.description),
      metric: asString(record.metric, fallbackItem.metric),
      icon: asServiceIcon(record.icon, fallbackItem.icon),
      published: asBoolean(record.published, fallbackItem.published),
    };
  });
}

function normalizeProcessSteps(value: unknown, fallback: CompanyProcessStep[]): CompanyProcessStep[] {
  const source = Array.isArray(value) && value.length > 0 ? value : fallback;

  return source.map((item, index) => {
    const record = asRecord(item);
    const fallbackItem = fallback[index] ?? fallback[0];

    return {
      id: asString(record.id, fallbackItem.id),
      label: asString(record.label, fallbackItem.label),
      title: asString(record.title, fallbackItem.title),
      text: asString(record.text, fallbackItem.text),
      icon: asProcessIcon(record.icon, fallbackItem.icon),
    };
  });
}

function normalizeArticles(value: unknown, fallback: CompanyArticle[]): CompanyArticle[] {
  const source = Array.isArray(value) && value.length > 0 ? value : fallback;

  return source.map((item, index) => {
    const record = asRecord(item);
    const fallbackItem = fallback[index] ?? fallback[0];
    const legacyBody = Array.isArray(record.body)
      ? record.body.filter((bodyItem) => typeof bodyItem === "string").join("\n\n")
      : record.body;

    return {
      id: asString(record.id, fallbackItem.id),
      title: asString(record.title, fallbackItem.title),
      category: asString(record.category, fallbackItem.category),
      date: asString(record.date, fallbackItem.date),
      readTime: asString(record.readTime, fallbackItem.readTime),
      excerpt: asString(record.excerpt, fallbackItem.excerpt),
      body: asString(legacyBody, fallbackItem.body),
      published: asBoolean(record.published, fallbackItem.published),
    };
  });
}

const protectedLegalSectionIds = new Set<string>(PROTECTED_LEGAL_SECTION_IDS);

function normalizeSections(value: unknown, fallback: EditableContentSection[]): EditableContentSection[] {
  const source = Array.isArray(value) && value.length > 0 ? value : fallback;

  const normalized = source.map((item, index) => {
    const record = asRecord(item);
    const fallbackItem = fallback[index] ?? fallback[0];

    return {
      id: asString(record.id, fallbackItem.id),
      heading: asString(record.heading, fallbackItem.heading),
      body: asString(record.body, fallbackItem.body),
    };
  });
  const normalizedById = new Map(normalized.map((section) => [section.id, section]));
  const fallbackIds = new Set(fallback.map((section) => section.id));

  return [
    ...fallback.map((fallbackSection) =>
      protectedLegalSectionIds.has(fallbackSection.id)
        ? fallbackSection
        : normalizedById.get(fallbackSection.id) ?? fallbackSection,
    ),
    ...normalized.filter((section) => !fallbackIds.has(section.id)),
  ];
}

function normalizePage(value: unknown, fallback: EditablePageContent): EditablePageContent {
  const record = asRecord(value);

  return {
    title: asString(record.title, fallback.title),
    eyebrow: asString(record.eyebrow, fallback.eyebrow),
    updated: asString(record.updated, fallback.updated),
    imageUrl: asString(record.imageUrl, fallback.imageUrl),
    imageAlt: asString(record.imageAlt, fallback.imageAlt),
    sections: normalizeSections(record.sections, fallback.sections),
  };
}

function normalizeWebsite(value: unknown, fallback: CompanyWebsiteContent): CompanyWebsiteContent {
  const record = asRecord(value);

  return {
    hero: normalizeHero(record.hero, fallback.hero),
    infoRows: normalizeInfoRows(record.infoRows, fallback.infoRows),
    servicesIntro: normalizeIntro(record.servicesIntro, fallback.servicesIntro),
    services: normalizeServices(record.services, fallback.services),
    processSteps: normalizeProcessSteps(record.processSteps, fallback.processSteps),
    articlesIntro: normalizeIntro(record.articlesIntro, fallback.articlesIntro),
    articles: normalizeArticles(record.articles, fallback.articles),
    footerText: asString(record.footerText, fallback.footerText),
  };
}

export function normalizeCompanyContent(value: unknown): CompanyContent {
  const record = asRecord(value);
  const pages = asRecord(record.pages);

  return {
    website: normalizeWebsite(record.website, defaultCompanyContent.website),
    pages: {
      about: normalizePage(pages.about, defaultCompanyContent.pages.about),
      privacy: {
        ...normalizePage(pages.privacy, defaultCompanyContent.pages.privacy),
        updated: defaultCompanyContent.pages.privacy.updated,
      },
      terms: {
        ...normalizePage(pages.terms, defaultCompanyContent.pages.terms),
        updated: defaultCompanyContent.pages.terms.updated,
      },
      fare: {
        ...normalizePage(pages.fare, defaultCompanyContent.pages.fare),
        updated: defaultCompanyContent.pages.fare.updated,
        sections: defaultCompanyContent.pages.fare.sections,
      },
      payment: {
        ...normalizePage(pages.payment, defaultCompanyContent.pages.payment),
        updated: defaultCompanyContent.pages.payment.updated,
        sections: defaultCompanyContent.pages.payment.sections,
      },
      cookies: normalizePage(pages.cookies, defaultCompanyContent.pages.cookies),
      refund: normalizePage(pages.refund, defaultCompanyContent.pages.refund),
      cancellation: normalizePage(pages.cancellation, defaultCompanyContent.pages.cancellation),
      driverBehaviour: normalizePage(
        pages.driverBehaviour,
        defaultCompanyContent.pages.driverBehaviour,
      ),
    },
  };
}

export function cloneCompanyContent(content: CompanyContent): CompanyContent {
  return normalizeCompanyContent(content);
}
