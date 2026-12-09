import { businessInfo } from "@/features/company-content/business-info";
import { businessDetailsSummary } from "@/features/company-content/protected-content";
import type { EditablePageContent } from "@/features/company-content/types";

export const defaultTermsPage: EditablePageContent = {
  title: "Terms and conditions",
  eyebrow: "Terms",
  updated: "21 July 2026",
  imageUrl: "",
  imageAlt: "",
  sections: [
    {
      id: "business-details",
      heading: "Business details",
      body: `These terms apply to bookings and website use for ${businessDetailsSummary}. Contact us at ${businessInfo.email} or ${businessInfo.phone}.`,
    },
    {
      id: "bookings",
      heading: "Bookings",
      body:
        "A booking request is not guaranteed until dispatch has reviewed and accepted it. We may contact you to confirm pickup, destination, timing, passenger, vehicle, payment, and driver instruction details.\n\n" +
        "You are responsible for entering accurate pickup, destination, contact, passenger, and timing details. Incorrect details may delay or prevent the service.",
    },
    {
      id: "fares-payment",
      heading: "Fares and payment",
      body:
        "Dispatch calculates the fare from the route, pickup time, vehicle, and trip requirements. Payment preferences are recorded for dispatch to arrange. Submitting a request does not charge or authorize a card. If you ask to change a confirmed trip, dispatch may provide a revised fare before proceeding.",
    },
    {
      id: "customer-cancellation",
      heading: "Customer cancellation",
      body:
        "Customers may cancel an eligible booking from the booking status screen until the ride is marked completed. The cancellation button is not shown after a booking is completed, cancelled, or rejected.\n\n" +
        "There is no cancellation fee in this website flow. If an online card authorization has not been captured, we will request release or cancellation of that authorization through Stripe. The time it takes for a released authorization to disappear from your card or bank account depends on your card issuer or bank.",
    },
    {
      id: "dispatch-cancellation",
      heading: "Dispatch cancellation and service availability",
      body:
        "Dispatch may reject or cancel a booking if the booking cannot be fulfilled, details are incomplete, the requested service is unavailable, payment cannot be authorized where required, or there are safety or operational concerns.\n\n" +
        "Availability may be affected by demand, traffic, weather, airport conditions, driver availability, vehicle availability, and events outside our reasonable control.",
    },
    {
      id: "consumer-law",
      heading: "Australian Consumer Law",
      body:
        "Nothing in these terms excludes, restricts, or modifies any consumer guarantee, right, or remedy you have under the Australian Consumer Law or any other law that cannot lawfully be excluded.",
    },
    {
      id: "google-maps",
      heading: "Google Maps",
      body:
        "This website includes Google Maps features and content. Use of Google Maps features and content is subject to the then-current Google Maps/Google Earth Additional Terms of Service and Google Privacy Policy. Map, route, distance, and time information may differ from actual road, traffic, pickup, and trip conditions.",
    },
    {
      id: "website-information",
      heading: "Website information",
      body:
        "We try to keep website information accurate and useful, but errors can occur. Contact us if you notice incorrect booking, contact, pricing, or service information.\n\n" +
        "These practical terms are provided for website and booking clarity and are not formal legal advice.",
    },
  ],
};

