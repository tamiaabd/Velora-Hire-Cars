import { businessInfo } from "@/features/company-content/business-info";
import type { EditablePageContent } from "@/features/company-content/types";

export const defaultPaymentPage: EditablePageContent = {
  title: "Payment policy",
  eyebrow: "Payment choices",
  updated: "19 July 2026",
  imageUrl: "",
  imageAlt: "",
  sections: [
    {
      id: "payment-options",
      heading: "Payment preferences",
      body:
        "Choose Pay to driver or Credit/debit card when you send a booking request. Eligible First Class Sedan bookings can also select Cabcharge. Dispatch confirms payment arrangements before travel.",
    },
    {
      id: "payment-amount",
      heading: "Payment and changes",
      body:
        "Submitting a booking request does not charge or authorize your card. A change to the trip may affect the fare. Contact dispatch before proceeding with a changed booking.",
    },
    {
      id: "payment-security",
      heading: "Payment questions",
      body:
        `Contact ${businessInfo.bookingEmail} or ${businessInfo.phoneDisplay} with your booking reference if you have a payment question or need help with an earlier card authorization.`,
    },
  ],
};

