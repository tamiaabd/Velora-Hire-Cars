import type { CompanyWebsiteContent } from "@/features/company-content/types";

/** Default CMS-editable public homepage content. */
export const defaultHomepageContent: CompanyWebsiteContent = {
  hero: {
    eyebrow: "Licensed Sydney Taxi Booking Service",
    title: "Velora Chauffeur & Hire Cars",
    description: "Premium Chauffeur & Luxury Car Services",
    primaryActionLabel: "Book a Taxi",
    secondaryActionLabel: "Call 0498 374 409",
  },
  infoRows: [
    {
      id: "service-area",
      label: "Service area",
      value: "Sydney metro and airport trips",
    },
    {
      id: "availability",
      label: "Availability",
      value: "Booking requests can be sent anytime; dispatch confirmation depends on availability",
    },
    {
      id: "flow",
      label: "Flow",
      value: "Route, fare, contact, confirmation",
    },
  ],
  servicesIntro: {
    eyebrow: "Our services",
    title: "Sydney taxi services we cover",
    description:
      "Airport, local, maxi, wheelchair-accessible, and pre-booked corporate taxi booking requests across Sydney.",
  },
  services: [
    {
      id: "airport-taxi",
      title: "Airport Taxi",
      eyebrow: "Airport trips",
      description:
        "Pickups and drop-offs for Sydney Airport terminals. Add your flight time and pickup point when you book.",
      metric: "Domestic & international",
      icon: "airport",
      published: true,
    },
    {
      id: "local-taxi",
      title: "Local Taxi",
      eyebrow: "Point to point",
      description:
        "Everyday Sydney trips — home, work, appointments, and nights out — with trip details confirmed by dispatch.",
      metric: "Across Sydney metro",
      icon: "local",
      published: true,
    },
    {
      id: "maxi-taxi",
      title: "Maxi Taxi",
      eyebrow: "Groups & luggage",
      description:
        "Larger vehicle requests for groups, families, and extra luggage. Request up to 11 seats for bigger parties.",
      metric: "Up to 11 seats",
      icon: "maxi",
      published: true,
    },
    {
      id: "wheelchair-accessible-taxi",
      title: "Wheelchair Accessible Taxi",
      eyebrow: "Accessible travel",
      description:
        "Request wheelchair-accessible travel when booking. Vehicle availability is confirmed by dispatch.",
      metric: "Request on booking",
      icon: "accessible",
      published: true,
    },
    {
      id: "corporate-prebooked-taxi",
      title: "Corporate / Pre-booked Taxi",
      eyebrow: "Plan ahead",
      description:
        "Book ahead for meetings, events, and early departures so dispatch can review the requested pickup time.",
      metric: "Book for later",
      icon: "corporate",
      published: true,
    },
  ],
  processSteps: [
    {
      id: "enter-pickup-destination",
      icon: "route",
      label: "1",
      title: "Enter pickup & destination",
      text: "Enter your pickup and destination to start a booking request.",
    },
    {
      id: "choose-vehicle",
      icon: "calendar",
      label: "2",
      title: "Choose vehicle & details",
      text: "Pick the vehicle, timing, passengers, and add any notes for the driver.",
    },
    {
      id: "submit-or-call",
      icon: "check",
      label: "3",
      title: "Submit request or call",
      text: "Send the booking request online, or call us to confirm your trip.",
    },
  ],
  articlesIntro: {
    eyebrow: "Planning",
    title: "Plain booking notes",
    description: "",
  },
  articles: [
    {
      id: "airport-pickup-details",
      title: "Airport pickup details that help",
      category: "Airport",
      date: "2026-05-20",
      readTime: "2 min read",
      excerpt: "Put the terminal, flight time, and pickup point in the booking notes.",
      body:
        "For airport pickups, include the terminal, flight time, passenger count, and luggage details. These are the details that usually affect the vehicle and pickup timing.\n\nFor early departures, choose a pickup time that leaves room for traffic, check-in, and security. A short note with the pickup point is enough.",
      published: true,
    },
    {
      id: "using-fixed-fare",
      title: "Using a fixed fare",
      category: "Fare",
      date: "2026-05-20",
      readTime: "2 min read",
      excerpt: "Fixed fares apply to the selected route and options.",
      body:
        "A fixed fare is based on the pickup, destination, vehicle type, passenger count, baby seat choice, and pickup time selected before the request is sent.\n\nIf any of those details change, dispatch may provide a new fare before continuing.",
      published: true,
    },
    {
      id: "driver-notes",
      title: "Driver notes to include",
      category: "Notes",
      date: "2026-05-20",
      readTime: "2 min read",
      excerpt: "Short notes are easier to use while a driver is on the way.",
      body:
        "Good instructions mention the entrance, landmark, gate, or reception point. Keep notes specific and easy to scan.\n\nDo not put payment or contact details in the driver notes. The booking form already has fields for those.",
      published: true,
    },
  ],
  footerText:
    "A Sydney chauffeur booking and dispatch service — book online, by phone or on WhatsApp and we arrange a professional chauffeur for airport transfers, corporate travel, weddings, events and long-distance trips.",
};
