import { businessInfo } from "@/features/company-content/business-info";
import { businessDetailsBody } from "@/features/company-content/protected-content";
import type { EditablePageContent } from "@/features/company-content/types";

export const defaultAboutPage: EditablePageContent = {
  title: "About us",
  eyebrow: businessInfo.name,
  updated: "",
  imageUrl: "",
  imageAlt: `${businessInfo.name} service`,
  sections: [
    {
      id: "about-business",
      heading: `About ${businessInfo.name}`,
      body:
        `${businessInfo.name} is a Sydney taxi booking and dispatch service. You book online or by phone, we arrange a licensed driver or operator, and the driver provides your ride — we are the booking service, not the vehicle operator on the road.\n\n` +
        `${businessInfo.name} takes booking requests for Sydney pickups, airport transfers, group travel, wheelchair-accessible cab requests where available, baby seat requests, and point-to-point trips.\n\n` +
        "The booking form collects the trip details needed to quote and confirm the ride. If a booking is urgent or needs a change, call us directly.",
    },
    {
      id: "business-details",
      heading: "Business details",
      body: businessDetailsBody,
    },
    {
      id: "contact",
      heading: "Contact",
      body:
        "For urgent bookings or changes, call us. For privacy, booking, or general questions, email us and include your booking reference if you have one.",
    },
  ],
};

