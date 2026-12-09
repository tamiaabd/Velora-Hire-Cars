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
        `${businessInfo.name} is a Sydney chauffeur booking and dispatch service. You book online, by phone or on WhatsApp, we arrange a licensed professional chauffeur, and the chauffeur provides your ride — we are the booking service, not the vehicle operator on the road.

` +
        `${businessInfo.name} takes bookings for airport transfers, corporate travel, wedding cars, event and cruise transfers, wine tours, golf transfers and long-distance travel, in executive and luxury sedans, SUVs and people movers. We take bookings 24/7, track flights for airport pickups, provide child seats on request and offer corporate accounts for businesses.

` +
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

