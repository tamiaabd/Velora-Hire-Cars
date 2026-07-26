import { businessInfo } from "@/features/company-content/business-info";
import type { EditablePageContent } from "@/features/company-content/types";

export const defaultDriverBehaviourPage: EditablePageContent = {
  title: "Driver behaviour report",
  eyebrow: "Safety & conduct",
  updated: "",
  imageUrl: "",
  imageAlt: "",
  sections: [
    {
      id: "about-this-report",
      heading: "About this report",
      body:
        "Passenger safety and respectful, professional driver conduct matter to us. Use this page to report any concern about a driver's behaviour, vehicle condition, route, or how a trip was handled, whether the trip was completed, cancelled, or did not arrive.\n\n" +
        "Examples of what you can report include unsafe or aggressive driving, rude or inappropriate conduct, overcharging or fare disputes, a vehicle that did not match the booking, or any safety incident during the trip.",
    },
    {
      id: "how-to-report",
      heading: "How to report a concern",
      body:
        `If you have a concern about driver conduct or safety on a recent trip, contact us at ${businessInfo.reportEmail} or ${businessInfo.phone}. Include your booking reference, the trip date, and a short description so we can review it.`,
    },
  ],
};

