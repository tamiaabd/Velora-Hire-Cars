import type {
  LuggageCount,
  PassengerCount,
  PaymentMethod,
} from "@/features/booking/types/booking";

export const SEDAN_VEHICLE_NAME = "Sedan";
export const PREMIUM_VEHICLE_NAME = "Premium";
export const MAXI_VEHICLE_NAME = "Maxi";
export const WHEELCHAIR_VEHICLE_NAME = "Wheelchair accessible taxi";
export const ELEVEN_SEATER_VEHICLE_NAME = "11 seater";

export const MAX_DESTINATIONS_TOTAL = 5;
export const MAX_BOOKING_NOTES_LENGTH = 320;
export const MAX_FLIGHT_NUMBER_LENGTH = 40;
export const BOOKING_SCHEDULE_MAX_DAYS = 90;

export const PASSENGER_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const satisfies
  readonly PassengerCount[];
export const LUGGAGE_OPTIONS = [0, 1, 2, 3, 4, 5, 6, 7] as const satisfies
  readonly LuggageCount[];

export interface BookingVehicleOption {
  /** Server contract — sent to dispatch. Never rename; presentation lives in `label`. */
  name: string;
  label: string;
  /** Display model line, e.g. "Mercedes-Benz S-Class or similar". */
  model: string;
  detail: string;
  passengerGuidance: string;
  maxPassengers: PassengerCount;
  maxLuggage: number;
  image: string;
  imageAlt: string;
  requiresDispatchConfirmation: boolean;
}

export const BOOKING_VEHICLE_OPTIONS = [
  {
    name: SEDAN_VEHICLE_NAME,
    label: "Executive Sedan",
    model: "Mercedes-Benz E-Class or similar",
    detail: "Chauffeur-driven comfort for airport transfers, meetings and evenings out.",
    passengerGuidance: "Up to 4 passengers",
    maxPassengers: 4,
    maxLuggage: 2,
    image: "/images/fleet/featured-executive-sedan.webp",
    imageAlt: "Black executive sedan at dusk",
    requiresDispatchConfirmation: false,
  },
  {
    name: PREMIUM_VEHICLE_NAME,
    label: "First Class Sedan",
    model: "Mercedes-Benz S-Class or similar",
    detail: "Flagship luxury with rear-seat comfort for VIP travel.",
    passengerGuidance: "Up to 4 passengers",
    maxPassengers: 4,
    maxLuggage: 2,
    image: "/images/fleet/featured-s-class.webp",
    imageAlt: "Black Mercedes-Benz S-Class luxury sedan",
    requiresDispatchConfirmation: false,
  },
  {
    name: MAXI_VEHICLE_NAME,
    label: "Luxury People Mover",
    model: "Mercedes-Benz V-Class or similar",
    detail: "Spacious group travel with room for everyone’s luggage.",
    passengerGuidance: "Up to 7 passengers",
    maxPassengers: 7,
    maxLuggage: 6,
    image: "/images/fleet/featured-v-class.webp",
    imageAlt: "Black Mercedes-Benz V-Class people mover",
    requiresDispatchConfirmation: false,
  },
  {
    name: WHEELCHAIR_VEHICLE_NAME,
    label: "Wheelchair Accessible",
    model: "Accessible van · ramp equipped",
    detail: "Request only; availability is confirmed by dispatch.",
    passengerGuidance: "Availability confirmed by dispatch",
    maxPassengers: 7,
    maxLuggage: 2,
    image: "/images/services/wheelchair.webp",
    imageAlt: "Wheelchair-accessible van with ramp deployed",
    requiresDispatchConfirmation: true,
  },
  {
    name: ELEVEN_SEATER_VEHICLE_NAME,
    label: "Luxury Minibus",
    model: "Sprinter-style minibus or similar",
    detail: "Request only; availability is confirmed by dispatch.",
    passengerGuidance: "For 8 to 11 passengers",
    maxPassengers: 11,
    maxLuggage: 8,
    image: "/images/fleet/featured-minibus.webp",
    imageAlt: "Black luxury minibus at a hotel entrance at dusk",
    requiresDispatchConfirmation: true,
  },
] as const satisfies readonly BookingVehicleOption[];

export interface BookingPaymentOption {
  method: PaymentMethod;
  title: string;
  detail: string;
  preferred?: boolean;
}

export const BOOKING_PAYMENT_OPTIONS = [
  {
    method: "online",
    title: "Online",
    detail: "Card is authorized now and charged when the ride is completed.",
    preferred: true,
  },
  {
    method: "pay_to_driver",
    title: "Pay to driver",
    detail: "Pay the fare directly to the driver when your ride is completed.",
    preferred: false,
  },
  {
    method: "cabcharge",
    title: "Pay with Cabcharge",
    detail:
      "Settle the fare with your Cabcharge card or account with the driver when your ride is completed.",
    preferred: false,
  },
] as const satisfies readonly BookingPaymentOption[];

export const DEFAULT_VEHICLE_NAME = SEDAN_VEHICLE_NAME;
export const DEFAULT_PASSENGER_COUNT: PassengerCount = 1;
export const DEFAULT_LUGGAGE_COUNT: LuggageCount = 0;

const LEGACY_VEHICLE_NAMES: Readonly<Record<string, string>> = {
  Standard: SEDAN_VEHICLE_NAME,
  "Wheel chair": WHEELCHAIR_VEHICLE_NAME,
  "11 seeter": ELEVEN_SEATER_VEHICLE_NAME,
};

const VEHICLE_NAMES = new Set<string>(BOOKING_VEHICLE_OPTIONS.map((option) => option.name));
const PAYMENT_METHODS = new Set<PaymentMethod>(
  BOOKING_PAYMENT_OPTIONS.map((option) => option.method),
);

export function isKnownVehicleName(value: unknown): value is string {
  return typeof value === "string" && VEHICLE_NAMES.has(value);
}

export function normalizeVehicleName(value: unknown): string {
  if (typeof value !== "string") {
    return DEFAULT_VEHICLE_NAME;
  }

  const normalized = LEGACY_VEHICLE_NAMES[value] ?? value;
  return isKnownVehicleName(normalized) ? normalized : DEFAULT_VEHICLE_NAME;
}

export function normalizeOptionalVehicleName(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const normalized = LEGACY_VEHICLE_NAMES[value] ?? value;
  return isKnownVehicleName(normalized) ? normalized : null;
}

export function getVehicleOption(vehicle: string): BookingVehicleOption | undefined {
  return BOOKING_VEHICLE_OPTIONS.find((option) => option.name === vehicle);
}

export function normalizePassengerCount(value: unknown): PassengerCount {
  return (PASSENGER_OPTIONS as readonly unknown[]).includes(value)
    ? (value as PassengerCount)
    : DEFAULT_PASSENGER_COUNT;
}

export function normalizeLuggage(value: unknown): LuggageCount {
  return (LUGGAGE_OPTIONS as readonly unknown[]).includes(value)
    ? (value as LuggageCount)
    : DEFAULT_LUGGAGE_COUNT;
}

export function normalizePaymentMethod(value: unknown): PaymentMethod {
  return isKnownPaymentMethod(value) ? value : "pay_to_driver";
}

export function isKnownPaymentMethod(value: unknown): value is PaymentMethod {
  return PAYMENT_METHODS.has(value as PaymentMethod);
}

export function getDisallowedVehicles(passengerCount: PassengerCount): readonly string[] {
  if (passengerCount >= 8) {
    return [
      SEDAN_VEHICLE_NAME,
      PREMIUM_VEHICLE_NAME,
      MAXI_VEHICLE_NAME,
      WHEELCHAIR_VEHICLE_NAME,
    ];
  }

  if (passengerCount >= 5) {
    return [SEDAN_VEHICLE_NAME, PREMIUM_VEHICLE_NAME];
  }

  return [];
}

export function isVehicleAllowedForPassengerCount(
  vehicle: string,
  passengerCount: PassengerCount,
): boolean {
  return isKnownVehicleName(vehicle) && !getDisallowedVehicles(passengerCount).includes(vehicle);
}

export function getFallbackVehicleForPassengerCount(
  passengerCount: PassengerCount,
): string {
  return passengerCount >= 8 ? ELEVEN_SEATER_VEHICLE_NAME : MAXI_VEHICLE_NAME;
}

export interface VehicleSelection {
  vehicle: string;
  vehicleToRestore: string | null;
}

export function resolveVehicleSelectionForPassengerCount(
  vehicle: string,
  passengerCount: PassengerCount,
  vehicleToRestore: string | null,
): VehicleSelection {
  const normalizedVehicle = normalizeVehicleName(vehicle);
  const normalizedRestore = normalizeOptionalVehicleName(vehicleToRestore);

  if (normalizedRestore) {
    if (isVehicleAllowedForPassengerCount(normalizedRestore, passengerCount)) {
      return { vehicle: normalizedRestore, vehicleToRestore: null };
    }

    return {
      vehicle: getFallbackVehicleForPassengerCount(passengerCount),
      vehicleToRestore: normalizedRestore,
    };
  }

  if (isVehicleAllowedForPassengerCount(normalizedVehicle, passengerCount)) {
    return { vehicle: normalizedVehicle, vehicleToRestore: null };
  }

  return {
    vehicle: getFallbackVehicleForPassengerCount(passengerCount),
    vehicleToRestore: normalizedVehicle,
  };
}

export function getPassengerSummary(
  passengerCount: PassengerCount,
  luggage: LuggageCount,
  babySeat: boolean,
): string {
  const parts = [`${passengerCount} passenger${passengerCount === 1 ? "" : "s"}`];

  if (luggage > 0) {
    parts.push(`${luggage} bag${luggage === 1 ? "" : "s"}`);
  }

  if (babySeat) {
    parts.push("baby seat");
  }

  return parts.join(", ");
}
