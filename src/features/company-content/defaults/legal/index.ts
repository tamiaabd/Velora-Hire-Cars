import { defaultAboutPage } from "@/features/company-content/defaults/legal/about";
import { defaultPrivacyPage } from "@/features/company-content/defaults/legal/privacy";
import { defaultTermsPage } from "@/features/company-content/defaults/legal/terms";
import { defaultFarePage } from "@/features/company-content/defaults/legal/fare";
import { defaultPaymentPage } from "@/features/company-content/defaults/legal/payment";
import { defaultCookiesPage } from "@/features/company-content/defaults/legal/cookies";
import { defaultRefundPage } from "@/features/company-content/defaults/legal/refund";
import { defaultCancellationPage } from "@/features/company-content/defaults/legal/cancellation";
import { defaultDriverBehaviourPage } from "@/features/company-content/defaults/legal/driver-behaviour";
import type { CompanyContent } from "@/features/company-content/types";

/** Protected/default legal pages, separate from editable homepage defaults. */
export const defaultLegalPageContent: CompanyContent["pages"] = {
  about: defaultAboutPage,
  privacy: defaultPrivacyPage,
  terms: defaultTermsPage,
  fare: defaultFarePage,
  payment: defaultPaymentPage,
  cookies: defaultCookiesPage,
  refund: defaultRefundPage,
  cancellation: defaultCancellationPage,
  driverBehaviour: defaultDriverBehaviourPage,
};

