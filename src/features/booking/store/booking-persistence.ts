import { isActiveAirportTerminalId } from "@/features/booking/lib/airport-fare";
import {
  getPersistedCountry,
  normalizeContactPhone,
} from "@/features/booking/lib/phone-number";
import type {
  AirportDirection,
  BookingCheckoutResult,
  BookingPaymentStatus,
  BookingStatus,
  BookingType,
  ContactDetails,
  Location,
  LocationSource,
  LuggageCount,
  PassengerCount,
  PaymentMethod,
} from "@/features/booking/types/booking";
import {
  DEFAULT_LUGGAGE_COUNT,
  DEFAULT_PASSENGER_COUNT,
  MAX_BOOKING_NOTES_LENGTH,
  MAX_DESTINATIONS_TOTAL,
  MAX_FLIGHT_NUMBER_LENGTH,
  normalizeLuggage,
  normalizeOptionalVehicleName,
  normalizePassengerCount,
  normalizePaymentMethod,
  normalizeVehicleName,
  resolveVehicleSelectionForPassengerCount,
} from "@/features/booking/domain/booking-options";

export const BOOKING_STORAGE_KEY = "silver-taxi-sydney-booking-state";
export const BOOKING_PERSISTENCE_VERSION = 19;

export interface PersistedStopSlot {
  key: string;
  location: Location | null;
}

export interface BookingPersistedState {
  pickup: Location | null;
  destination: Location | null;
  stops: PersistedStopSlot[];
  bookingType: BookingType;
  scheduledAt: string;
  fixedPrice: boolean;
  paymentMethod: PaymentMethod;
  vehicle: string;
  vehicleToRestore: string | null;
  passengerCount: PassengerCount;
  luggage: LuggageCount;
  bookFullVehicle: boolean;
  babySeat: boolean;
  airportMode: boolean;
  airportDirection: AirportDirection;
  airportTerminalId: string | null;
  flightNumber: string;
  contact: ContactDetails;
  notes: string;
  legalAccepted: boolean;
  submittedBooking: BookingCheckoutResult | null;
}

export const BOOKING_PERSISTED_FIELDS = [
  "pickup",
  "destination",
  "stops",
  "bookingType",
  "scheduledAt",
  "fixedPrice",
  "paymentMethod",
  "vehicle",
  "vehicleToRestore",
  "passengerCount",
  "luggage",
  "bookFullVehicle",
  "babySeat",
  "airportMode",
  "airportDirection",
  "airportTerminalId",
  "flightNumber",
  "contact",
  "notes",
  "legalAccepted",
  "submittedBooking",
] as const satisfies readonly (keyof BookingPersistedState)[];

const DEFAULT_CONTACT: ContactDetails = {
  name: "",
  countryIso: "AU",
  countryCode: "+61",
  phone: "",
  email: "",
};

const LOCATION_SOURCES = new Set<LocationSource>([
  "places",
  "map",
  "preset",
  "manual",
  "current",
]);
const BOOKING_STATUSES = new Set<BookingStatus>([
  "payment_pending",
  "pending",
  "accepted",
  "rejected",
  "completed",
  "cancelled",
  "tomorrow",
  "future",
]);
const PAYMENT_STATUSES = new Set<BookingPaymentStatus>([
  "checkout_created",
  "authorized",
  "expired",
  "authorization_cancelled",
  "capturing",
  "captured",
  "capture_failed",
  "payment_failed",
  "pay_to_driver",
]);

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function stringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function normalizeLocation(value: unknown): Location | null {
  const location = asRecord(value);
  if (!location) {
    return null;
  }

  const id = stringValue(location.id).trim();
  const address = stringValue(location.address).trim();
  const label = stringValue(location.label).trim();
  const lat = location.lat;
  const lng = location.lng;

  if (
    !id ||
    !address ||
    !label ||
    typeof lat !== "number" ||
    !Number.isFinite(lat) ||
    typeof lng !== "number" ||
    !Number.isFinite(lng)
  ) {
    return null;
  }

  const source = LOCATION_SOURCES.has(location.source as LocationSource)
    ? (location.source as LocationSource)
    : undefined;

  return {
    id,
    address,
    label,
    lat,
    lng,
    ...(typeof location.placeId === "string" && location.placeId
      ? { placeId: location.placeId }
      : {}),
    ...(source ? { source } : {}),
  };
}

function normalizeStops(value: unknown): PersistedStopSlot[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const seenKeys = new Set<string>();

  return value.slice(0, MAX_DESTINATIONS_TOTAL - 1).flatMap((entry, index) => {
    const stop = asRecord(entry);
    if (!stop) {
      return [];
    }

    let key = stringValue(stop.key).trim() || `migrated-stop-${index + 1}`;
    if (seenKeys.has(key)) {
      key = `${key}-${index + 1}`;
    }
    seenKeys.add(key);

    return [{ key, location: normalizeLocation(stop.location) }];
  });
}

function normalizeContact(value: unknown): ContactDetails {
  const contact = asRecord(value);
  const normalized: ContactDetails = {
    ...DEFAULT_CONTACT,
    name: stringValue(contact?.name),
    countryIso: getPersistedCountry(
      typeof contact?.countryIso === "string" ? contact.countryIso : undefined,
      stringValue(contact?.countryCode, DEFAULT_CONTACT.countryCode),
    ),
    countryCode: stringValue(contact?.countryCode, DEFAULT_CONTACT.countryCode),
    phone: stringValue(contact?.phone),
    email: stringValue(contact?.email),
    phoneE164: undefined,
  };
  const phone = normalizeContactPhone(normalized);

  if (phone.status === "valid") {
    normalized.countryIso = phone.countryIso;
    normalized.countryCode = phone.countryCode;
    normalized.phone = phone.phone;
    normalized.phoneE164 = phone.e164;
  }

  return normalized;
}

function isStripeCheckoutUrl(value: unknown): value is string {
  return typeof value === "string" && value.startsWith("https://checkout.stripe.com/");
}

function normalizeSubmittedBooking(
  value: unknown,
  fallbackPaymentMethod: PaymentMethod,
): BookingCheckoutResult | null {
  const booking = asRecord(value);
  if (!booking) {
    return null;
  }

  const bookingId = stringValue(booking.bookingId).trim();
  const status = booking.status as BookingStatus;
  const paymentStatus = booking.paymentStatus as BookingPaymentStatus;
  const paymentMethod = normalizePaymentMethod(booking.paymentMethod ?? fallbackPaymentMethod);

  if (
    !bookingId ||
    !BOOKING_STATUSES.has(status) ||
    !PAYMENT_STATUSES.has(paymentStatus) ||
    booking.currency !== "AUD" ||
    typeof booking.fare !== "number" ||
    !Number.isFinite(booking.fare) ||
    booking.fare < 0 ||
    typeof booking.routeDistanceKm !== "number" ||
    !Number.isFinite(booking.routeDistanceKm) ||
    booking.routeDistanceKm < 0
  ) {
    return null;
  }

  return {
    bookingId,
    ...(typeof booking.displayId === "string" && booking.displayId
      ? { displayId: booking.displayId }
      : {}),
    ...(isStripeCheckoutUrl(booking.checkoutUrl) ? { checkoutUrl: booking.checkoutUrl } : {}),
    ...(typeof booking.cancelToken === "string" && booking.cancelToken
      ? { cancelToken: booking.cancelToken }
      : {}),
    status,
    paymentStatus,
    paymentMethod,
    fare: booking.fare,
    currency: "AUD",
    routeDistanceKm: booking.routeDistanceKm,
    routeDurationText:
      typeof booking.routeDurationText === "string" ? booking.routeDurationText : null,
    ...(booking.fareBreakdown && typeof booking.fareBreakdown === "object"
      ? { fareBreakdown: booking.fareBreakdown as BookingCheckoutResult["fareBreakdown"] }
      : {}),
  };
}

function inferAirportFromLegacyEndpoints(
  pickup: Location | null,
  destination: Location | null,
): Pick<
  BookingPersistedState,
  "airportMode" | "airportDirection" | "airportTerminalId" | "flightNumber"
> {
  const pickupTerminal = pickup?.id.startsWith("terminal-")
    ? pickup.id.slice("terminal-".length)
    : null;
  const destinationTerminal = destination?.id.startsWith("terminal-")
    ? destination.id.slice("terminal-".length)
    : null;

  if (isActiveAirportTerminalId(pickupTerminal)) {
    return {
      airportMode: true,
      airportDirection: "pickup",
      airportTerminalId: pickupTerminal,
      flightNumber: "",
    };
  }

  if (isActiveAirportTerminalId(destinationTerminal)) {
    return {
      airportMode: true,
      airportDirection: "dropoff",
      airportTerminalId: destinationTerminal,
      flightNumber: "",
    };
  }

  return {
    airportMode: false,
    airportDirection: "pickup",
    airportTerminalId: null,
    flightNumber: "",
  };
}

export function migrateBookingPersistedState(
  persistedState: unknown,
  persistedVersion = 0,
): BookingPersistedState {
  const state = asRecord(persistedState) ?? {};
  const pickup = normalizeLocation(state.pickup);
  const destination = normalizeLocation(state.destination);
  const stops = normalizeStops(state.stops);
  const bookFullVehicle = state.bookFullVehicle === true;
  const passengerCount = bookFullVehicle
    ? 4
    : normalizePassengerCount(state.passengerCount ?? DEFAULT_PASSENGER_COUNT);
  const luggage = normalizeLuggage(state.luggage ?? DEFAULT_LUGGAGE_COUNT);
  const vehicleSelection = resolveVehicleSelectionForPassengerCount(
    normalizeVehicleName(state.vehicle),
    passengerCount,
    normalizeOptionalVehicleName(state.vehicleToRestore),
  );
  const paymentMethod = normalizePaymentMethod(state.paymentMethod);
  const legacyAirport = inferAirportFromLegacyEndpoints(pickup, destination);
  const airportMode =
    persistedVersion >= BOOKING_PERSISTENCE_VERSION
      ? state.airportMode === true
      : legacyAirport.airportMode;
  const airportDirection: AirportDirection =
    persistedVersion >= BOOKING_PERSISTENCE_VERSION
      ? state.airportDirection === "dropoff"
        ? "dropoff"
        : "pickup"
      : legacyAirport.airportDirection;
  const airportTerminalId =
    airportMode &&
    persistedVersion >= BOOKING_PERSISTENCE_VERSION &&
    isActiveAirportTerminalId(state.airportTerminalId)
      ? state.airportTerminalId
      : airportMode && persistedVersion < BOOKING_PERSISTENCE_VERSION
        ? legacyAirport.airportTerminalId
        : null;
  const flightNumber =
    airportMode && airportDirection === "pickup" && airportTerminalId
      ? stringValue(state.flightNumber).slice(0, MAX_FLIGHT_NUMBER_LENGTH)
      : "";

  return {
    pickup,
    destination,
    stops,
    bookingType: state.bookingType === "later" ? "later" : "now",
    scheduledAt: stringValue(state.scheduledAt),
    fixedPrice: typeof state.fixedPrice === "boolean" ? state.fixedPrice : true,
    paymentMethod,
    vehicle: vehicleSelection.vehicle,
    vehicleToRestore: vehicleSelection.vehicleToRestore,
    passengerCount,
    luggage,
    bookFullVehicle,
    babySeat: state.babySeat === true,
    airportMode,
    airportDirection,
    airportTerminalId,
    flightNumber,
    contact: normalizeContact(state.contact),
    notes: stringValue(state.notes).slice(0, MAX_BOOKING_NOTES_LENGTH),
    legalAccepted: state.legalAccepted === true,
    submittedBooking: normalizeSubmittedBooking(state.submittedBooking, paymentMethod),
  };
}

export function createBookingPersistedState(
  source: BookingPersistedState,
): BookingPersistedState {
  return migrateBookingPersistedState(source, BOOKING_PERSISTENCE_VERSION);
}
