import { defaultHomepageContent } from "@/features/company-content/defaults/homepage";
import { defaultLegalPageContent } from "@/features/company-content/defaults/legal";
import type { CompanyContent } from "@/features/company-content/types";

export {
  COMPANY_CONTENT_COLLECTION,
  COMPANY_CONTENT_DOCUMENT_ID,
  PROCESS_ICON_VALUES,
  SERVICE_ICON_VALUES,
} from "@/features/company-content/types";
export type {
  CompanyArticle,
  CompanyContent,
  CompanyHeroContent,
  CompanyInfoRow,
  CompanyLegalPageKey,
  CompanyProcessStep,
  CompanySectionIntro,
  CompanyService,
  CompanyWebsiteContent,
  CompanyWebsiteSection,
  EditableContentSection,
  EditablePageContent,
  ProcessIcon,
  ServiceIcon,
} from "@/features/company-content/types";

export const defaultCompanyContent: CompanyContent = {
  website: defaultHomepageContent,
  pages: defaultLegalPageContent,
};
