import { businessInfo } from "@/features/company-content/business-info";
import type { EditablePageContent } from "@/features/company-content/types";

export const defaultFarePage: EditablePageContent = {
  title: "Fare pricing policy",
  eyebrow: "Transparent pricing",
  updated: "4 December 2026",
  imageUrl: "",
  imageAlt: "",
  sections: [
    {
      id: "fare-status",
      heading: "How dispatch confirms fares",
      body:
        "The booking form shows an estimated fare based on your route, pickup time, vehicle and trip options. We include the fare calculated at submission in your booking receipt and send it by SMS and, if you provided an email address, by email. Dispatch confirms availability and any fare changes.",
    },
    {
      id: "included-excluded",
      heading: "Additional charges and changes",
      body:
        "Road tolls, airport or parking fees, waiting time, and customer-requested changes may affect what you pay. Ask dispatch which charges are included before travelling. Dispatch will communicate a revised fare when an agreed change affects pricing.",
    },
    {
      id: "fare-questions",
      heading: "Questions or fare disputes",
      body:
        `Contact ${businessInfo.name} at ${businessInfo.bookingEmail} or ${businessInfo.phoneDisplay} with your booking reference. Driver conduct or overcharging concerns can also be reported through the Driver behaviour report page. Refund and cancellation rules are available on their dedicated policy pages.`,
    },
  ],
};

