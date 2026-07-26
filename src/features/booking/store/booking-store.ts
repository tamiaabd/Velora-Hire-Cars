"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AirportDirection,
  BookingCheckoutResult,
  BookingPaymentStatus,
  BookingStatus,
  BookingType,
  ContactDetails,
  Location,
  LuggageCount,
  PassengerCount,
  PaymentMethod,
} from "@/features/booking/types/booking";
import {
  DEFAULT_FARE_CONFIG,
  DEFAULT_FARE_MULTIPLIER,
  type FareConfig,
  normalizeFareConfig,
  normalizeFareMultiplier,
} from "@/features/booking/lib/fare-config";
import {
  DEFAULT_LUGGAGE_COUNT,
  DEFAULT_PASSENGER_COUNT,
  DEFAULT_VEHICLE_NAME,
  getDisallowedVehicles,
  isKnownVehicleName,
  MAX_BOOKING_NOTES_LENGTH,
  MAX_DESTINATIONS_TOTAL,
  MAX_FLIGHT_NUMBER_LENGTH,
  normalizeLuggage,
  normalizePassengerCount,
  resolveVehicleSelectionForPassengerCount,
} from "@/features/booking/domain/booking-options";
import {
  calculateFare,
  type FareCalculationInput,
} from "@/features/booking/domain/fare-pricing";
import {
  BOOKING_PERSISTENCE_VERSION,
  BOOKING_STORAGE_KEY,
  createBookingPersistedState,
  migrateBookingPersistedState,
  type BookingPersistedState,
  type PersistedStopSlot,
} from "@/features/booking/store/booking-persistence";
import {
  isOnlinePaymentAvailable,
  ONLINE_AUTHORIZATION_MAX_MS,
} from "@/features/booking/domain/booking-validation";
import { isActiveAirportTerminalId } from "@/features/booking/lib/airport-fare";

const DEFAULT_CONTACT: ContactDetails = {
  name: "",
  countryIso: "AU",
  countryCode: "+61",
  phone: "",
  email: "",
};

export type StopSlot = PersistedStopSlot;

export interface BookingState extends BookingPersistedState {
  fare: number;
  routeDistanceKm: number | null;
  routeDurationText: string | null;
  fareMultiplier: number;
  fareConfig: FareConfig;
  setPickup: (location: Location | null) => void;
  setDestination: (location: Location | null) => void;
  addDestination: () => void;
  updateStop: (key: string, location: Location | null) => void;
  removeStop: (key: string) => void;
  setBookingType: (bookingType: BookingType) => void;
  setScheduledAt: (scheduledAt: string) => void;
  setAirportMode: (airportMode: boolean) => void;
  setAirportDirection: (airportDirection: AirportDirection) => void;
  setAirportTerminalId: (airportTerminalId: string | null) => void;
  setFlightNumber: (flightNumber: string) => void;
  setFixedPrice: (fixedPrice: boolean) => void;
  setPaymentMethod: (paymentMethod: PaymentMethod) => void;
  setVehicle: (vehicle: string) => void;
  setPassengerCount: (passengerCount: PassengerCount) => void;
  setLuggage: (luggage: LuggageCount) => void;
  setBookFullVehicle: (bookFullVehicle: boolean) => void;
  setBabySeat: (babySeat: boolean) => void;
  setFareMultiplier: (fareMultiplier: number) => void;
  setFareConfig: (fareConfig: FareConfig) => void;
  refreshFare: () => void;
  setContact: (contact: Partial<ContactDetails>) => void;
  setNotes: (notes: string) => void;
  setLegalAccepted: (legalAccepted: boolean) => void;
  setRouteMetrics: (distanceKm: number | null, durationText: string | null) => void;
  setSubmittedBooking: (submittedBooking: BookingCheckoutResult) => void;
  setSubmittedBookingSnapshot: (
    status: BookingStatus,
    paymentStatus?: BookingPaymentStatus,
  ) => void;
  clearSubmittedBooking: () => void;
  resetBooking: () => void;
}

function newStopKey() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `stop-${Math.random().toString(36).slice(2)}`;
}

export const initialBookingPersistedState: BookingPersistedState = {
  pickup: null,
  destination: null,
  stops: [],
  bookingType: "now",
  scheduledAt: "",
  fixedPrice: true,
  paymentMethod: "pay_to_driver",
  vehicle: DEFAULT_VEHICLE_NAME,
  vehicleToRestore: null,
  passengerCount: DEFAULT_PASSENGER_COUNT,
  luggage: DEFAULT_LUGGAGE_COUNT,
  bookFullVehicle: false,
  babySeat: false,
  airportMode: false,
  airportDirection: "pickup",
  airportTerminalId: null,
  flightNumber: "",
  contact: DEFAULT_CONTACT,
  notes: "",
  legalAccepted: false,
  submittedBooking: null,
};

function getInitialRuntimeState() {
  return {
    ...initialBookingPersistedState,
    stops: [],
    contact: { ...DEFAULT_CONTACT },
    fare: 0,
    routeDistanceKm: null,
    routeDurationText: null,
    fareMultiplier: DEFAULT_FARE_MULTIPLIER,
    fareConfig: DEFAULT_FARE_CONFIG,
  };
}

function calculateFareForState(
  state: BookingState,
  overrides: Partial<FareCalculationInput> = {},
) {
  return calculateFare({
    pickup: state.pickup,
    destination: state.destination,
    fixedPrice: state.fixedPrice,
    routeDistanceKm: state.routeDistanceKm,
    vehicle: state.vehicle,
    passengerCount: state.passengerCount,
    luggage: state.luggage,
    babySeat: state.babySeat,
    fareConfig: state.fareConfig,
    bookingType: state.bookingType,
    scheduledAt: state.scheduledAt,
    airportTerminalId: state.airportTerminalId,
    ...overrides,
  });
}

export const useBookingStore = create<BookingState>()(
  persist<BookingState, [], [], BookingPersistedState>(
    (set) => ({
      ...getInitialRuntimeState(),
      setPickup: (pickup) =>
        set((state) => ({
          pickup,
          routeDistanceKm: null,
          routeDurationText: null,
          fare: calculateFareForState(state, { pickup, routeDistanceKm: null }),
        })),
      setDestination: (destination) =>
        set((state) => ({
          destination,
          routeDistanceKm: null,
          routeDurationText: null,
          fare: calculateFareForState(state, { destination, routeDistanceKm: null }),
        })),
      addDestination: () =>
        set((state) => {
          if (!state.destination || state.stops.length >= MAX_DESTINATIONS_TOTAL - 1) {
            return {};
          }

          return {
            stops: [...state.stops, { key: newStopKey(), location: state.destination }],
            destination: null,
            routeDistanceKm: null,
            routeDurationText: null,
            fare: calculateFareForState(state, {
              destination: null,
              routeDistanceKm: null,
            }),
          };
        }),
      updateStop: (key, location) =>
        set((state) => ({
          stops: state.stops.map((slot) =>
            slot.key === key ? { ...slot, location } : slot,
          ),
          routeDistanceKm: null,
          routeDurationText: null,
          fare: calculateFareForState(state, { routeDistanceKm: null }),
        })),
      removeStop: (key) =>
        set((state) => {
          const stops = state.stops.filter((slot) => slot.key !== key);
          if (stops.length === state.stops.length) {
            return {};
          }

          return {
            stops,
            routeDistanceKm: null,
            routeDurationText: null,
            fare: calculateFareForState(state, { routeDistanceKm: null }),
          };
        }),
      setBookingType: (bookingType) =>
        set((state) => ({
          bookingType,
          fare: calculateFareForState(state, { bookingType }),
        })),
      setScheduledAt: (scheduledAt) =>
        set((state) => ({
          scheduledAt,
          fare: calculateFareForState(state, { scheduledAt }),
        })),
      setAirportMode: (airportMode) =>
        set((state) => ({
          airportMode,
          ...(airportMode ? {} : { airportTerminalId: null, flightNumber: "" }),
          fare: calculateFareForState(state, {
            airportTerminalId: airportMode ? state.airportTerminalId : null,
          }),
        })),
      setAirportDirection: (airportDirection) =>
        set((state) => ({
          airportDirection,
          ...(airportDirection === "dropoff" ? { flightNumber: "" } : {}),
          fare: calculateFareForState(state),
        })),
      setAirportTerminalId: (airportTerminalId) =>
        set((state) => {
          const normalizedTerminalId = isActiveAirportTerminalId(airportTerminalId)
            ? airportTerminalId
            : null;

          return {
            airportTerminalId: normalizedTerminalId,
            ...(normalizedTerminalId ? {} : { flightNumber: "" }),
            fare: calculateFareForState(state, {
              airportTerminalId: normalizedTerminalId,
            }),
          };
        }),
      setFlightNumber: (flightNumber) =>
        set({ flightNumber: flightNumber.slice(0, MAX_FLIGHT_NUMBER_LENGTH) }),
      setFixedPrice: (fixedPrice) =>
        set((state) => ({
          fixedPrice,
          fare: calculateFareForState(state, { fixedPrice }),
        })),
      setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
      setVehicle: (vehicle) =>
        set((state) => {
          if (
            !isKnownVehicleName(vehicle) ||
            getDisallowedVehicles(state.passengerCount).includes(vehicle)
          ) {
            return {};
          }

          return {
            vehicle,
            vehicleToRestore: null,
            fare: calculateFareForState(state, { vehicle }),
          };
        }),
      setPassengerCount: (nextPassengerCount) =>
        set((state) => {
          const passengerCount = normalizePassengerCount(nextPassengerCount);
          const vehicleSelection = resolveVehicleSelectionForPassengerCount(
            state.vehicle,
            passengerCount,
            state.vehicleToRestore,
          );

          return {
            passengerCount,
            vehicle: vehicleSelection.vehicle,
            vehicleToRestore: vehicleSelection.vehicleToRestore,
            bookFullVehicle: false,
            fare: calculateFareForState(state, {
              vehicle: vehicleSelection.vehicle,
              passengerCount,
            }),
          };
        }),
      setLuggage: (nextLuggage) =>
        set((state) => {
          const luggage = normalizeLuggage(nextLuggage);
          return {
            luggage,
            fare: calculateFareForState(state, { luggage }),
          };
        }),
      setBookFullVehicle: (bookFullVehicle) =>
        set((state) => {
          const passengerCount = bookFullVehicle ? 4 : state.passengerCount;
          const vehicleSelection = resolveVehicleSelectionForPassengerCount(
            state.vehicle,
            passengerCount,
            state.vehicleToRestore,
          );

          return {
            bookFullVehicle,
            passengerCount,
            vehicle: vehicleSelection.vehicle,
            vehicleToRestore: vehicleSelection.vehicleToRestore,
            fare: calculateFareForState(state, {
              vehicle: vehicleSelection.vehicle,
              passengerCount,
            }),
          };
        }),
      setBabySeat: (babySeat) =>
        set((state) => ({
          babySeat,
          fare: calculateFareForState(state, { babySeat }),
        })),
      setFareMultiplier: (fareMultiplier) =>
        set((state) => {
          const normalized = normalizeFareMultiplier(fareMultiplier);
          const fareConfig = { ...state.fareConfig, fareMultiplier: normalized };

          return {
            fareMultiplier: normalized,
            fareConfig,
            fare: calculateFareForState(state, { fareConfig }),
          };
        }),
      setFareConfig: (fareConfig) =>
        set((state) => {
          const normalized = normalizeFareConfig(fareConfig as unknown as Record<string, unknown>);

          return {
            fareMultiplier: normalized.fareMultiplier,
            fareConfig: normalized,
            fare: calculateFareForState(state, { fareConfig: normalized }),
          };
        }),
      refreshFare: () => set((state) => ({ fare: calculateFareForState(state) })),
      setContact: (contact) =>
        set((state) => ({ contact: { ...state.contact, ...contact } })),
      setNotes: (notes) => set({ notes: notes.slice(0, MAX_BOOKING_NOTES_LENGTH) }),
      setLegalAccepted: (legalAccepted) => set({ legalAccepted }),
      setRouteMetrics: (distanceKm, routeDurationText) =>
        set((state) => ({
          routeDistanceKm: distanceKm,
          routeDurationText,
          fare: calculateFareForState(state, { routeDistanceKm: distanceKm }),
        })),
      setSubmittedBooking: (submittedBooking) => set({ submittedBooking }),
      setSubmittedBookingSnapshot: (status, paymentStatus) =>
        set((state) => ({
          submittedBooking: state.submittedBooking
            ? {
                ...state.submittedBooking,
                status,
                paymentStatus: paymentStatus ?? state.submittedBooking.paymentStatus,
              }
            : null,
        })),
      clearSubmittedBooking: () => set({ submittedBooking: null }),
      resetBooking: () =>
        set((state) => ({
          ...getInitialRuntimeState(),
          fareMultiplier: state.fareMultiplier,
          fareConfig: state.fareConfig,
        })),
    }),
    {
      name: BOOKING_STORAGE_KEY,
      version: BOOKING_PERSISTENCE_VERSION,
      migrate: (persistedState, persistedVersion) =>
        migrateBookingPersistedState(persistedState, persistedVersion),
      partialize: (state) => createBookingPersistedState(state),
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...migrateBookingPersistedState(
          persistedState,
          BOOKING_PERSISTENCE_VERSION,
        ),
        fare: 0,
        routeDistanceKm: null,
        routeDurationText: null,
        fareMultiplier: DEFAULT_FARE_MULTIPLIER,
        fareConfig: DEFAULT_FARE_CONFIG,
      }),
    },
  ),
);

export {
  getDisallowedVehicles,
  isOnlinePaymentAvailable,
  MAX_DESTINATIONS_TOTAL,
  ONLINE_AUTHORIZATION_MAX_MS,
};
export { WHEELCHAIR_VEHICLE_NAME } from "@/features/booking/domain/booking-options";
export {
  calculateFareBreakdown,
  type FareCalculationInput,
} from "@/features/booking/domain/fare-pricing";
