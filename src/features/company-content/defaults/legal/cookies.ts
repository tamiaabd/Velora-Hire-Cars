import { businessInfo } from "@/features/company-content/business-info";
import type { EditablePageContent } from "@/features/company-content/types";

export const defaultCookiesPage: EditablePageContent = {
  title: "Cookie policy",
  eyebrow: "Cookies & choices",
  updated: "19 July 2026",
  imageUrl: "",
  imageAlt: "",
  sections: [
    {
      id: "cookie-overview",
      heading: "How this website uses browser storage",
      body:
        "This policy explains three categories: Necessary, Website analytics, and Advertising measurement. Necessary features remain enabled. Website analytics and advertising measurement are optional and controlled through versioned choices.",
    },
    {
      id: "necessary-storage",
      heading: "Necessary and functional storage",
      body:
        "The website stores an unfinished booking on your device so entered trip details can survive a refresh. It also stores your versioned analytics and advertising choices so the banner does not ask on every page. These necessary entries remain until cleared, replaced, or removed. Firebase authentication storage is used for the restricted admin area.",
    },
    {
      id: "third-party-services",
      heading: "Maps, payment, and service providers",
      body:
        "Google Maps Platform may process location, place, route, device, and technical information when map or address features are used. Stripe may use necessary cookies and technical information when secure checkout is opened. Firebase provides hosting, database, function, and authentication services. These providers handle information under their own terms and privacy policies.",
    },
    {
      id: "analytics-storage",
      heading: "Website analytics storage",
      body:
        "Website analytics begins only after consent. A random pseudonymous session identifier and a safe pending-event queue are stored in session storage. The session rotates after 30 minutes of inactivity. Consented event-level server records are retained for up to 90 days. Analytics stores fixed event and attribution categories only, never names, contact details, addresses, notes, form values, full URLs, query strings, click IDs, search terms, arbitrary campaign values, card details, or booking/payment identifiers in the admin activity view.\n\nIf analytics is rejected, reset, or revoked, first-party tracking stops immediately and the session and queue are removed. Activity observed before consent is not persisted or sent later.",
    },
    {
      id: "advertising-storage",
      heading: "Google Ads measurement",
      body:
        "Google Ads conversion tracking measures contact actions. Advanced Google Consent Mode defaults analytics storage, advertising storage, advertising user data, and advertising personalisation to denied. Reject optional keeps all four denied but may permit Google's documented limited cookieless signals. Analytics-only grants analytics storage while advertising signals remain denied. Accept all grants the supported signals. We do not intentionally include booking or contact-form personal information in Google Ads conversion events.",
    },
    {
      id: "cookie-controls",
      heading: "Your choices",
      body:
        "Use Accept all, Reject optional, or Manage choices in the consent banner. Website analytics may be enabled while advertising measurement remains disabled. Advertising measurement requires analytics, so selecting advertising enables analytics; disabling analytics also disables advertising. Reopen the choices at any time using Cookie settings in the footer. Revoking analytics clears its session and pending queue immediately. Clearing browser storage may also remove an unfinished booking and cause the banner to reappear.\n\nGoogle advertising choices are available at https://adssettings.google.com/. Information about Google's processing of business data is available at https://business.safety.google/privacy/.",
    },
    {
      id: "cookie-contact",
      heading: "Contact",
      body: `For questions about cookies, advertising measurement, or privacy, contact ${businessInfo.complianceEmail}.`,
    },
  ],
};

