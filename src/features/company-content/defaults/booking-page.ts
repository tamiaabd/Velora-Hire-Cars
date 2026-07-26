/**
 * Operational booking copy is code-managed so validation and payment wording
 * cannot drift away from the booking contract through CMS edits. The booking
 * page intro sources these values directly.
 */
export const defaultBookingPageContent = {
  eyebrow: "Booking composer",
  title: "Compose your Sydney journey",
  description:
    "Complete every section in any order. We calculate an estimate here, then the server confirms the route and fare when you submit.",
  estimateLabel: "Estimated fare",
  confirmedFareLabel: "Confirmed fare",
  dispatchNotice:
    "Submitting a request does not guarantee a vehicle until dispatch confirms it.",
} as const;
