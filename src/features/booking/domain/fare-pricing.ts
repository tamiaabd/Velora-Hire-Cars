import { deriveAirportDirection } from "@/features/booking/lib/airport-fare";
import {
  isEveningFareActive,
  type FareConfig,
} from "@/features/booking/lib/fare-config";
import type {
  BookingType,
  FareBreakdown,
  Location,
  LuggageCount,
  PassengerCount,
} from "@/features/booking/types/booking";
import {
  DEFAULT_VEHICLE_NAME,
  ELEVEN_SEATER_VEHICLE_NAME,
  MAXI_VEHICLE_NAME,
  WHEELCHAIR_VEHICLE_NAME,
} from "@/features/booking/domain/booking-options";

const STANDARD_MINIMUM_FARE = 30;
const AIRPORT_PICKUP_MINIMUM_FARE = 45;
const AIRPORT_DROPOFF_MINIMUM_FARE = 40;
const BABY_SEAT_SURCHARGE = 12;

// These values deliberately mirror the existing client estimate. The server
// independently re-routes and re-prices every request and remains authoritative.
const SERVICE_PRICE_MULTIPLIERS: Readonly<Record<string, number>> = {
  [DEFAULT_VEHICLE_NAME]: 0.9,
  Premium: 1.17,
  [MAXI_VEHICLE_NAME]: 1.26,
  [WHEELCHAIR_VEHICLE_NAME]: 2.34,
  [ELEVEN_SEATER_VEHICLE_NAME]: 1.8,
  "Wheel chair": 2.34,
};
const INCLUDED_PASSENGERS_BY_VEHICLE: Readonly<Record<string, number>> = {
  [MAXI_VEHICLE_NAME]: 4,
  [ELEVEN_SEATER_VEHICLE_NAME]: 8,
};
const EXTRA_PASSENGER_FARE_RATIO = 0.1;

export interface FareCalculationInput {
  pickup: Location | null;
  destination: Location | null;
  fixedPrice: boolean;
  routeDistanceKm: number | null;
  vehicle: string;
  passengerCount: PassengerCount;
  luggage: LuggageCount;
  babySeat: boolean;
  fareConfig: FareConfig;
  bookingType: BookingType;
  scheduledAt: string;
  airportTerminalId: string | null;
}

function estimateFareForDistance(distanceKm: number, fixedPrice: boolean) {
  const baseFare = 12.4;
  const premiumKmRate = 3.35;
  const bookingFee = fixedPrice ? 5.75 : 3.2;
  const fixedPriceBuffer = fixedPrice ? 1.08 : 1;

  return Math.round((baseFare + distanceKm * premiumKmRate + bookingFee) * fixedPriceBuffer);
}

function getServicePriceMultiplier(vehicle: string) {
  return SERVICE_PRICE_MULTIPLIERS[vehicle] ?? SERVICE_PRICE_MULTIPLIERS[DEFAULT_VEHICLE_NAME];
}

function getExtraPassengerSurcharge(
  vehicle: string,
  passengerCount: PassengerCount,
  baseDistanceFare: number,
) {
  const includedPassengers = INCLUDED_PASSENGERS_BY_VEHICLE[vehicle];
  if (!includedPassengers) {
    return 0;
  }

  const extraPassengers = Math.max(0, passengerCount - includedPassengers);
  return Math.round(extraPassengers * baseDistanceFare * EXTRA_PASSENGER_FARE_RATIO);
}

export function calculateFareBreakdown({
  pickup,
  destination,
  fixedPrice,
  routeDistanceKm,
  vehicle,
  passengerCount,
  luggage,
  babySeat,
  fareConfig,
  bookingType,
  scheduledAt,
  airportTerminalId,
}: FareCalculationInput): FareBreakdown | null {
  // Luggage remains part of the domain input but currently has no surcharge.
  void luggage;

  if (!pickup || !destination || routeDistanceKm === null) {
    return null;
  }

  const distanceFare = estimateFareForDistance(routeDistanceKm, fixedPrice);
  const baseFare = Math.round(distanceFare * getServicePriceMultiplier(vehicle));
  const extraPassengerSurcharge = getExtraPassengerSurcharge(
    vehicle,
    passengerCount,
    distanceFare,
  );
  const babySeatSurcharge = babySeat ? BABY_SEAT_SURCHARGE : 0;
  const adjustedFare = Math.round(
    (baseFare + extraPassengerSurcharge + babySeatSurcharge) * fareConfig.fareMultiplier,
  );
  const airportDirection = deriveAirportDirection(pickup, destination);
  const applicableMinimumFare =
    airportDirection === "pickup"
      ? AIRPORT_PICKUP_MINIMUM_FARE
      : airportDirection === "dropoff"
        ? AIRPORT_DROPOFF_MINIMUM_FARE
        : STANDARD_MINIMUM_FARE;
  const fareAfterMinimum = Math.max(applicableMinimumFare, adjustedFare);
  const eveningPricingApplied = isEveningFareActive(
    fareConfig,
    bookingType,
    scheduledAt,
  );
  const eveningSurcharge = eveningPricingApplied
    ? Math.round((fareAfterMinimum * fareConfig.eveningSurchargePercent) / 100)
    : 0;
  const airportPickupToll = airportDirection === "pickup" ? fareConfig.airportPickupToll : 0;
  const finalFare = fareAfterMinimum + eveningSurcharge + airportPickupToll;

  return {
    calculatedFareCents: adjustedFare * 100,
    applicableMinimumFareCents: applicableMinimumFare * 100,
    minimumAdjustmentCents: Math.max(0, applicableMinimumFare - adjustedFare) * 100,
    eveningSurchargeCents: eveningSurcharge * 100,
    airportPickupTollCents: Math.round(airportPickupToll * 100),
    finalFareCents: finalFare * 100,
    airportDirection,
    airportTerminalId: airportDirection ? airportTerminalId : null,
    eveningPricingApplied,
    eveningSurchargePercent: eveningPricingApplied ? fareConfig.eveningSurchargePercent : 0,
    eveningStartTime: eveningPricingApplied ? fareConfig.eveningStartTime : null,
    eveningEndTime: eveningPricingApplied ? fareConfig.eveningEndTime : null,
    pricingTimezone: "Australia/Sydney",
  };
}

export function calculateFare(input: FareCalculationInput): number {
  return (calculateFareBreakdown(input)?.finalFareCents ?? 0) / 100;
}
