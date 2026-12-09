export type BookingType = "now" | "later";

export type PassengerCount = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export type LuggageCount = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type LocationKind = "pickup" | "destination";

export type LocationSource = "places" | "map" | "preset" | "manual" | "current";

export type BookingPaymentPreference = "pay_to_driver" | "pay_card_to_driver" | "cabcharge";

export type PaymentMethod = "online" | BookingPaymentPreference;

export type BookingStatus =
  | "payment_pending"
  | "pending"
  | "accepted"
  | "rejected"
  | "completed"
  | "cancelled"
  | "tomorrow"
  | "future";

export type DispatchBookingStatus = Exclude<BookingStatus, "payment_pending">;

export type BookingPaymentStatus =
  | "checkout_created"
  | "authorized"
  | "expired"
  | "authorization_cancelled"
  | "capturing"
  | "captured"
  | "capture_failed"
  | "payment_failed"
  | "pay_to_driver";

export type BookingCurrency = "AUD";

export type PricingVersion = "v1" | "v2";

export type AirportDirection = "pickup" | "dropoff";

export interface FareBreakdown {
  calculatedFareCents: number;
  applicableMinimumFareCents: number;
  minimumAdjustmentCents: number;
  eveningSurchargeCents: number;
  airportPickupTollCents: number;
  finalFareCents: number;
  airportDirection: AirportDirection | null;
  airportTerminalId: string | null;
  eveningPricingApplied: boolean;
  eveningSurchargePercent: number;
  eveningStartTime: string | null;
  eveningEndTime: string | null;
  pricingTimezone: "Australia/Sydney";
  pricedForTimestamp?: unknown;
}

export interface Location {
  id: string;
  address: string;
  label: string;
  lat: number;
  lng: number;
  placeId?: string;
  source?: LocationSource;
}

export interface ContactDetails {
  name: string;
  countryIso?: string;
  countryCode: string;
  phone: string;
  phoneE164?: string;
  email: string;
}

export interface RouteMetrics {
  distanceKm: number | null;
  durationText: string | null;
}

export interface BookingRequestPayload {
  checkoutAttemptId?: string;
  analyticsSessionId?: string;
  pickup: Location;
  destination: Location;
  stops: Location[];
  bookingType: BookingType;
  scheduledAt: string | null;
  fixedPrice: boolean;
  paymentMethod: PaymentMethod;
  vehicle: string;
  passengerCount: PassengerCount;
  luggage: LuggageCount;
  bookFullVehicle: boolean;
  babySeat: boolean;
  airportDirection: AirportDirection | null;
  airportTerminalId: string | null;
  clientEstimatedFareCents?: number;
  contact: ContactDetails;
  notes: string;
  legalAccepted: boolean;
}

export interface BookingReceipt {
  backend?: "shared";
  bookingId: string;
  displayId?: string;
  cancelToken?: string;
  fareCents?: number;
  status: BookingStatus;
  paymentStatus: BookingPaymentStatus;
  paymentMethod: PaymentMethod;
}

export type VeloraBookingRequest = Omit<
  BookingRequestPayload,
  "fixedPrice" | "checkoutAttemptId" | "clientEstimatedFareCents" | "analyticsSessionId" | "paymentMethod"
> & { requestId: string; paymentMethod: BookingPaymentPreference };

export type VeloraFarePreviewRequest = Pick<VeloraBookingRequest,
  "pickup" | "destination" | "stops" | "bookingType" | "scheduledAt" | "vehicle" |
  "passengerCount" | "babySeat" | "airportDirection" | "airportTerminalId"
>;

export interface VeloraFarePreview {
  fareCents: number;
  routeDistanceKm: number;
  routeDurationText: string | null;
  fareBreakdown: Pick<FareBreakdown,
    "calculatedFareCents" | "minimumAdjustmentCents" | "eveningSurchargeCents" | "airportPickupTollCents"
  >;
}

export interface BookingCheckoutResult extends BookingReceipt {
  checkoutUrl?: string;
  fare: number;
  currency: BookingCurrency;
  routeDistanceKm: number;
  routeDurationText: string | null;
  fareBreakdown?: FareBreakdown;
}

export interface BookingStatusSnapshot {
  bookingId: string;
  status: BookingStatus;
  paymentStatus?: BookingPaymentStatus;
  updatedAt?: unknown;
}

export interface BookingRecord extends BookingRequestPayload {
  id: string;
  displayId?: string;
  taxiNumber?: string;
  status: BookingStatus;
  paymentStatus?: BookingPaymentStatus;
  fare: number;
  currency: BookingCurrency;
  routeDistanceKm: number;
  routeDurationText: string | null;
  pricingVersion: PricingVersion;
  fareBreakdown?: FareBreakdown;
  stripeCheckoutSessionId?: string | null;
  stripePaymentIntentId?: string | null;
  amountCents?: number;
  captureDeadline?: unknown;
  authorizedAt?: unknown;
  capturedAt?: unknown;
  authorizationCancelledAt?: unknown;
  checkoutExpiredAt?: unknown;
  captureError?: string;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface BookingStatusUpdateResult {
  bookingId: string;
  status: BookingStatus;
  paymentStatus: BookingPaymentStatus;
}

export interface BookingCancelResult {
  bookingId: string;
  status: BookingStatus;
  paymentStatus: BookingPaymentStatus;
}
