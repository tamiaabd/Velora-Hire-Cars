import { businessInfo } from "@/features/company-content/business-info";
import type { EditablePageContent } from "@/features/company-content/types";

export const defaultRefundPage: EditablePageContent = {
  title: "Refund policy",
  eyebrow: "Refunds",
  updated: "21 May 2026",
  imageUrl: "",
  imageAlt: "",
  sections: [
    {
      id: "refund-policy",
      heading: "Refund policy",
      body:
        "If an online card authorization has not been captured, we will request release or cancellation of that authorization through Stripe. The time it takes for a released authorization to disappear from your card or bank account depends on your card issuer or bank.\n\n" +
        "Pay-to-driver fares are settled directly with the driver or operator, so any pay-to-driver refund or adjustment is handled with them. If a valid duplicate or incorrect website charge occurs, contact us with your booking reference and we will review it and refund where the charge is found to be valid.",
    },
    {
      id: "how-to-request",
      heading: "How to request a refund",
      body:
        `Email ${businessInfo.bookingEmail} or call ${businessInfo.phoneDisplay} with your booking reference, the trip date, and a short description. We review valid website refund requests and respond by email.`,
    },
  ],
};

