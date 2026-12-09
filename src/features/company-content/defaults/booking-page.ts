/**
 * Operational booking copy is code-managed so validation and payment wording
 * cannot drift away from the booking contract through CMS edits. The booking
 * page intro sources these values directly.
 */
export const defaultBookingPageContent = {
  eyebrow: "Booking composer",
  title: "Compose your Sydney journey",
  description:
    "Review your trip and send your request to dispatch.",
  dispatchNotice:
    "Submitting a request does not guarantee a vehicle until dispatch confirms it.",
} as const;
