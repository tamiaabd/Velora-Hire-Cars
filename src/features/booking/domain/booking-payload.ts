import { isActiveAirportTerminalId } from "@/features/booking/lib/airport-fare";
import { normalizeContactPhone } from "@/features/booking/lib/phone-number";
import type {
  AirportDirection,
  BookingRequestPayload,
  BookingType,
  ContactDetails,
  Location,
  LuggageCount,
  PassengerCount,
  PaymentMethod,
} from "@/features/booking/types/booking";
import { MAX_BOOKING_NOTES_LENGTH } from "@/features/booking/domain/booking-options";

export interface BookingPayloadStop {
  key: string;
  location: Location | null;
}

export interface BookingPayloadSource {
  pickup: Location | null;
  destination: Location | null;
  stops: readonly BookingPayloadStop[];
  bookingType: BookingType;
  scheduledAt: string;
  fixedPrice: boolean;
  paymentMethod: PaymentMethod;
  fare: number;
  vehicle: string;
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
}

export interface BuildBookingPayloadOptions {
  analyticsSessionId?: string;
}

export class BookingPayloadError extends Error {
  constructor(
    public readonly field: "pickup" | "destination" | "stops" | "notes",
    message: string,
  ) {
    super(message);
    this.name = "BookingPayloadError";
  }
}

export function hasActiveAirportTerminal(
  source: Pick<
    BookingPayloadSource,
    "airportMode" | "airportTerminalId"
  >,
): source is typeof source & { airportTerminalId: string } {
  return source.airportMode && isActiveAirportTerminalId(source.airportTerminalId);
}

export function getActiveFlightNumber(
  source: Pick<
    BookingPayloadSource,
    "airportMode" | "airportDirection" | "airportTerminalId" | "flightNumber"
  >,
): string {
  if (!hasActiveAirportTerminal(source) || source.airportDirection !== "pickup") {
    return "";
  }

  return source.flightNumber.trim();
}

export function composeBookingNotes(
  source: Pick<
    BookingPayloadSource,
    "airportMode" | "airportDirection" | "airportTerminalId" | "flightNumber" | "notes"
  >,
): string {
  const flightNumber = getActiveFlightNumber(source);

  return [flightNumber ? `Flight: ${flightNumber}` : "", source.notes]
    .filter(Boolean)
    .join("\n");
}

function normalizeSubmittedContact(contact: ContactDetails): ContactDetails {
  const normalizedPhone = normalizeContactPhone(contact);

  if (normalizedPhone.status === "valid") {
    return {
      ...contact,
      countryIso: normalizedPhone.countryIso,
      countryCode: normalizedPhone.countryCode,
      phone: normalizedPhone.phone,
      phoneE164: normalizedPhone.e164,
    };
  }

  return {
    name: contact.name,
    countryCode: contact.countryCode,
    phone: contact.phone.trim(),
    email: contact.email,
    ...(contact.countryIso ? { countryIso: contact.countryIso } : {}),
  };
}

export function buildBookingPayload(
  source: BookingPayloadSource,
  options: BuildBookingPayloadOptions = {},
): BookingRequestPayload {
  if (!source.pickup) {
    throw new BookingPayloadError("pickup", "A pickup location is required.");
  }

  if (!source.destination) {
    throw new BookingPayloadError("destination", "A destination is required.");
  }

  if (source.stops.some((stop) => stop.location === null)) {
    throw new BookingPayloadError("stops", "Finish or remove every intermediate destination.");
  }

  const notes = composeBookingNotes(source);
  if (notes.length > MAX_BOOKING_NOTES_LENGTH) {
    throw new BookingPayloadError(
      "notes",
      `Driver instructions, including flight details, must be ${MAX_BOOKING_NOTES_LENGTH} characters or fewer.`,
    );
  }

  const airportTerminalActive = hasActiveAirportTerminal(source);

  return {
    ...(options.analyticsSessionId
      ? { analyticsSessionId: options.analyticsSessionId }
      : {}),
    pickup: source.pickup,
    destination: source.destination,
    stops: source.stops.map((stop) => stop.location as Location),
    bookingType: source.bookingType,
    scheduledAt: source.bookingType === "later" ? source.scheduledAt : null,
    fixedPrice: source.fixedPrice,
    paymentMethod: source.paymentMethod,
    vehicle: source.vehicle,
    passengerCount: source.passengerCount,
    luggage: source.luggage,
    bookFullVehicle: source.bookFullVehicle,
    babySeat: source.babySeat,
    airportDirection: airportTerminalActive ? source.airportDirection : null,
    airportTerminalId: airportTerminalActive ? source.airportTerminalId : null,
    clientEstimatedFareCents: Math.round(
      Number.isFinite(source.fare) && source.fare >= 0 ? source.fare * 100 : 0,
    ),
    contact: normalizeSubmittedContact(source.contact),
    notes,
    legalAccepted: source.legalAccepted,
  };
}
