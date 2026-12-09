import { isActiveAirportTerminalId } from "@/features/booking/lib/airport-fare";
import { parseSydneyDateTimeLocal } from "@/features/booking/lib/fare-config";
import type {
  AirportDirection,
  BookingType,
  ContactDetails,
  Location,
  LuggageCount,
  PassengerCount,
  PaymentMethod,
} from "@/features/booking/types/booking";
import {
  BOOKING_SCHEDULE_MAX_DAYS,
  isKnownPaymentMethod,
  isKnownVehicleName,
  isVehicleAllowedForPassengerCount,
  LUGGAGE_OPTIONS,
  MAX_BOOKING_NOTES_LENGTH,
  MAX_DESTINATIONS_TOTAL,
  PASSENGER_OPTIONS,
} from "@/features/booking/domain/booking-options";
import { normalizeContactPhone } from "@/features/booking/lib/phone-number";
import { composeBookingNotes } from "@/features/booking/domain/booking-payload";

export const ONLINE_AUTHORIZATION_MAX_MS = 6 * 24 * 60 * 60 * 1000;
export const BOOKING_SCHEDULE_MAX_MS = BOOKING_SCHEDULE_MAX_DAYS * 24 * 60 * 60 * 1000;

export const BOOKING_SECTION_IDS = [
  "journey",
  "date-time",
  "requirements",
  "vehicle-fare",
  "contact",
  "instructions",
  "payment",
  "consent",
] as const;

export type BookingSectionId = (typeof BOOKING_SECTION_IDS)[number];

export type BookingFieldId =
  | "pickup"
  | "destination"
  | `stop-${string}`
  | "route"
  | "scheduledAt"
  | "airportTerminalId"
  | "flightNumber"
  | "passengerCount"
  | "luggage"
  | "vehicle"
  | "contactName"
  | "contactPhone"
  | "contactEmail"
  | "notes"
  | "paymentMethod"
  | "legalAccepted";

export interface BookingIssue {
  code: string;
  section: BookingSectionId;
  field: BookingFieldId;
  targetId: string;
  message: string;
}

export interface BookingValidationStop {
  key: string;
  location: Location | null;
}

export interface BookingValidationState {
  pickup: Location | null;
  destination: Location | null;
  stops: readonly BookingValidationStop[];
  routeDistanceKm: number | null;
  bookingType: BookingType;
  scheduledAt: string;
  airportMode: boolean;
  airportDirection: AirportDirection;
  airportTerminalId: string | null;
  flightNumber: string;
  passengerCount: PassengerCount;
  luggage: LuggageCount;
  vehicle: string;
  vehiclePreference: string | null;
  contact: ContactDetails;
  notes: string;
  paymentMethod: PaymentMethod;
  legalAccepted: boolean;
}

export interface BookingValidationOptions {
  now?: number;
  requireClientRoute?: boolean;
}

export const BOOKING_FIELD_TARGETS = {
  pickup: "pickup-location",
  destination: "destination-location",
  route: "booking-route-status",
  scheduledAt: "scheduled-at",
  airportTerminalId: "airport-terminal",
  flightNumber: "flight-number",
  passengerCount: "passenger-count",
  luggage: "luggage-count",
  vehicle: "booking-vehicle",
  contactName: "contact-name",
  contactPhone: "contact-phone",
  contactEmail: "contact-email",
  notes: "driver-notes",
  paymentMethod: "payment-method",
  legalAccepted: "legal-accepted",
} as const;

function issue(
  code: string,
  section: BookingSectionId,
  field: BookingFieldId,
  targetId: string,
  message: string,
): BookingIssue {
  return { code, section, field, targetId, message };
}

function isUsableLocation(location: Location | null): location is Location {
  return Boolean(
    location &&
      typeof location.address === "string" &&
      location.address.trim() &&
      typeof location.lat === "number" &&
      Number.isFinite(location.lat) &&
      typeof location.lng === "number" &&
      Number.isFinite(location.lng),
  );
}

export function isOnlinePaymentAvailable(
  bookingType: BookingType,
  scheduledAt: string,
  now = Date.now(),
): boolean {
  if (bookingType === "now") {
    return true;
  }

  const scheduled = parseSydneyDateTimeLocal(scheduledAt);
  return Boolean(
    scheduled &&
      scheduled.getTime() >= now &&
      scheduled.getTime() <= now + ONLINE_AUTHORIZATION_MAX_MS,
  );
}

export function getBookingIssues(
  state: BookingValidationState,
  options: BookingValidationOptions = {},
): BookingIssue[] {
  const now = options.now ?? Date.now();
  const issues: BookingIssue[] = [];
  const pickupValid = isUsableLocation(state.pickup);
  const destinationValid = isUsableLocation(state.destination);

  if (!pickupValid) {
    issues.push(
      issue(
        "journey.pickup.required",
        "journey",
        "pickup",
        BOOKING_FIELD_TARGETS.pickup,
        "Add a pickup location.",
      ),
    );
  }

  if (!destinationValid) {
    issues.push(
      issue(
        "journey.destination.required",
        "journey",
        "destination",
        BOOKING_FIELD_TARGETS.destination,
        "Add a destination.",
      ),
    );
  }

  state.stops.forEach((stop) => {
    if (!isUsableLocation(stop.location)) {
      const field = `stop-${stop.key}` as const;
      issues.push(
        issue(
          "journey.stop.incomplete",
          "journey",
          field,
          field,
          "Finish or remove the empty destination.",
        ),
      );
    }
  });

  if (state.stops.length + 1 > MAX_DESTINATIONS_TOTAL) {
    issues.push(
      issue(
        "journey.stops.maximum",
        "journey",
        "destination",
        BOOKING_FIELD_TARGETS.destination,
        `A trip can include up to ${MAX_DESTINATIONS_TOTAL} destinations.`,
      ),
    );
  }

  const hasIncompleteStop = state.stops.some((stop) => !isUsableLocation(stop.location));
  if (
    options.requireClientRoute !== false &&
    pickupValid &&
    destinationValid &&
    !hasIncompleteStop &&
    (state.routeDistanceKm === null ||
      !Number.isFinite(state.routeDistanceKm) ||
      state.routeDistanceKm < 0)
  ) {
    issues.push(
      issue(
        "journey.route.not-ready",
        "journey",
        "route",
        BOOKING_FIELD_TARGETS.route,
        "Wait for Google Maps to calculate the route.",
      ),
    );
  }

  if (
    state.airportMode &&
    state.airportTerminalId !== null &&
    !isActiveAirportTerminalId(state.airportTerminalId)
  ) {
    issues.push(
      issue(
        "journey.airport-terminal.invalid",
        "journey",
        "airportTerminalId",
        BOOKING_FIELD_TARGETS.airportTerminalId,
        "Choose a recognized Sydney Airport terminal.",
      ),
    );
  }

  if (
    state.airportMode &&
    state.airportDirection === "pickup" &&
    isActiveAirportTerminalId(state.airportTerminalId) &&
    !state.flightNumber.trim()
  ) {
    issues.push(
      issue(
        "journey.flight-number.required",
        "journey",
        "flightNumber",
        BOOKING_FIELD_TARGETS.flightNumber,
        "Enter your flight number.",
      ),
    );
  }

  let scheduledTime: number | null = null;
  if (state.bookingType === "later") {
    if (!state.scheduledAt) {
      issues.push(
        issue(
          "date-time.scheduled-at.required",
          "date-time",
          "scheduledAt",
          BOOKING_FIELD_TARGETS.scheduledAt,
          "Choose a pickup date and time.",
        ),
      );
    } else {
      const scheduled = parseSydneyDateTimeLocal(state.scheduledAt);
      const scheduledTimestamp = scheduled?.getTime() ?? null;
      scheduledTime = scheduledTimestamp;

      if (!scheduled) {
        issues.push(
          issue(
            "date-time.scheduled-at.invalid",
            "date-time",
            "scheduledAt",
            BOOKING_FIELD_TARGETS.scheduledAt,
            "Enter a valid pickup date and time.",
          ),
        );
      } else if (scheduledTimestamp !== null && scheduledTimestamp < now) {
        issues.push(
          issue(
            "date-time.scheduled-at.past",
            "date-time",
            "scheduledAt",
            BOOKING_FIELD_TARGETS.scheduledAt,
            "Pickup time can't be in the past.",
          ),
        );
      } else if (
        scheduledTimestamp !== null &&
        scheduledTimestamp > now + BOOKING_SCHEDULE_MAX_MS
      ) {
        issues.push(
          issue(
            "date-time.scheduled-at.too-far",
            "date-time",
            "scheduledAt",
            BOOKING_FIELD_TARGETS.scheduledAt,
            `Choose a pickup within the next ${BOOKING_SCHEDULE_MAX_DAYS} days.`,
          ),
        );
      }
    }
  }

  const passengerCountValid = (PASSENGER_OPTIONS as readonly unknown[]).includes(
    state.passengerCount,
  );
  if (!passengerCountValid) {
    issues.push(
      issue(
        "requirements.passenger-count.invalid",
        "requirements",
        "passengerCount",
        BOOKING_FIELD_TARGETS.passengerCount,
        "Choose between 1 and 11 passengers.",
      ),
    );
  }

  if (!(LUGGAGE_OPTIONS as readonly unknown[]).includes(state.luggage)) {
    issues.push(
      issue(
        "requirements.luggage.invalid",
        "requirements",
        "luggage",
        BOOKING_FIELD_TARGETS.luggage,
        "Choose between 0 and 7 luggage items.",
      ),
    );
  }

  if (!isKnownVehicleName(state.vehicle)) {
    issues.push(
      issue(
        "vehicle-fare.vehicle.invalid",
        "vehicle-fare",
        "vehicle",
        BOOKING_FIELD_TARGETS.vehicle,
        "Choose an available vehicle option.",
      ),
    );
  } else if (
    passengerCountValid &&
    !isVehicleAllowedForPassengerCount(state.vehicle, state.passengerCount)
  ) {
    issues.push(
      issue(
        "vehicle-fare.vehicle.capacity",
        "vehicle-fare",
        "vehicle",
        BOOKING_FIELD_TARGETS.vehicle,
        `The selected vehicle is not available for ${state.passengerCount} passengers.`,
      ),
    );
  }

  if (!state.contact.name.trim()) {
    issues.push(
      issue(
        "contact.name.required",
        "contact",
        "contactName",
        BOOKING_FIELD_TARGETS.contactName,
        "Enter the passenger name.",
      ),
    );
  }

  if (!state.contact.phone.trim()) {
    issues.push(
      issue(
        "contact.phone.required",
        "contact",
        "contactPhone",
        BOOKING_FIELD_TARGETS.contactPhone,
        "Enter a contact number.",
      ),
    );
  }

  if (options.requireClientRoute === false && state.contact.phone.trim() &&
      normalizeContactPhone(state.contact).status !== "valid") {
    issues.push(issue("contact.phone.invalid", "contact", "contactPhone", BOOKING_FIELD_TARGETS.contactPhone, "Enter a valid contact number."));
  }

  if (
    state.contact.email.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.contact.email.trim())
  ) {
    issues.push(
      issue(
        "contact.email.invalid",
        "contact",
        "contactEmail",
        BOOKING_FIELD_TARGETS.contactEmail,
        "Enter a valid email address.",
      ),
    );
  }

  if (composeBookingNotes(state).length > MAX_BOOKING_NOTES_LENGTH) {
    issues.push(
      issue(
        "instructions.notes.too-long",
        "instructions",
        "notes",
        BOOKING_FIELD_TARGETS.notes,
        `Driver instructions, including flight details, must be ${MAX_BOOKING_NOTES_LENGTH} characters or fewer.`,
      ),
    );
  }

  if (!isKnownPaymentMethod(state.paymentMethod)) {
    issues.push(
      issue(
        "payment.method.invalid",
        "payment",
        "paymentMethod",
        BOOKING_FIELD_TARGETS.paymentMethod,
        "Choose an available payment method.",
      ),
    );
  } else if (
    state.paymentMethod === "online" &&
    state.bookingType === "later" &&
    scheduledTime !== null &&
    scheduledTime >= now &&
    scheduledTime > now + ONLINE_AUTHORIZATION_MAX_MS
  ) {
    issues.push(
      issue(
        "payment.online.outside-authorization-window",
        "payment",
        "paymentMethod",
        BOOKING_FIELD_TARGETS.paymentMethod,
        "Online card authorization is available only for pickups within the next 6 days. Choose pay to driver or Cabcharge.",
      ),
    );
  }

  if (!state.legalAccepted) {
    issues.push(
      issue(
        "consent.legal.required",
        "consent",
        "legalAccepted",
        BOOKING_FIELD_TARGETS.legalAccepted,
        "Accept the collection statement, privacy notice, fare policy, and terms.",
      ),
    );
  }

  return issues;
}

export function getBookingSectionIssues(
  state: BookingValidationState,
  section: BookingSectionId,
  options: BookingValidationOptions = {},
): BookingIssue[] {
  return getBookingIssues(state, options).filter((issueItem) => issueItem.section === section);
}

export function getBookingSectionCompletion(
  state: BookingValidationState,
  options: BookingValidationOptions = {},
): Record<BookingSectionId, boolean> {
  const incompleteSections = new Set(
    getBookingIssues(state, options).map((issueItem) => issueItem.section),
  );

  return Object.fromEntries(
    BOOKING_SECTION_IDS.map((section) => [section, !incompleteSections.has(section)]),
  ) as Record<BookingSectionId, boolean>;
}
