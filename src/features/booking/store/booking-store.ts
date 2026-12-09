"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AirportDirection,
  BookingReceipt,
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
  DEFAULT_LUGGAGE_COUNT,
  DEFAULT_PASSENGER_COUNT,
  DEFAULT_VEHICLE_NAME,
  getDisallowedVehicles,
  isKnownVehicleName,
  MAX_BOOKING_NOTES_LENGTH,
  MAX_DESTINATIONS_TOTAL,
  MAX_FLIGHT_NUMBER_LENGTH,
  normalizeLuggage,
  PREMIUM_VEHICLE_NAME,
  normalizePassengerCount,
  normalizeVehiclePreference,
  resolveVehicleSelectionForPassengerCount,
} from "@/features/booking/domain/booking-options";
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
  routeDistanceKm: number | null;
  routeDurationText: string | null;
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
  setPaymentMethod: (paymentMethod: PaymentMethod) => void;
  setVehicle: (vehicle: string, preference?: string | null) => void;
  setPassengerCount: (passengerCount: PassengerCount) => void;
  setLuggage: (luggage: LuggageCount) => void;
  setBookFullVehicle: (bookFullVehicle: boolean) => void;
  setBabySeat: (babySeat: boolean) => void;
  setContact: (contact: Partial<ContactDetails>) => void;
  setNotes: (notes: string) => void;
  setLegalAccepted: (legalAccepted: boolean) => void;
  setRouteMetrics: (distanceKm: number | null, durationText: string | null) => void;
  setSubmittedBooking: (submittedBooking: BookingReceipt) => void;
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
  vehiclePreference: null,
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
    routeDistanceKm: null,
    routeDurationText: null,
  };
}

export const useBookingStore = create<BookingState>()(
  persist<BookingState, [], [], BookingPersistedState>(
    (set) => ({
      ...getInitialRuntimeState(),
      setPickup: (pickup) =>
        set({
          pickup,
          routeDistanceKm: null,
          routeDurationText: null,
        }),
      setDestination: (destination) =>
        set({
          destination,
          routeDistanceKm: null,
          routeDurationText: null,
        }),
      addDestination: () =>
        set((state) => {
          if (!state.destination || state.stops.length >= MAX_DESTINATIONS_TOTAL - 1) {
            return {};
          }

          return {
            stops: [...state.stops, { key: newStopKey(), location: null }],
            routeDistanceKm: null,
            routeDurationText: null,
          };
        }),
      updateStop: (key, location) =>
        set((state) => ({
          stops: state.stops.map((slot) =>
            slot.key === key ? { ...slot, location } : slot,
          ),
          routeDistanceKm: null,
          routeDurationText: null,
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
          };
        }),
      setBookingType: (bookingType) =>
        set({
          bookingType,
        }),
      setScheduledAt: (scheduledAt) =>
        set({
          scheduledAt,
        }),
      setAirportMode: (airportMode) =>
        set({
          airportMode,
          ...(airportMode ? {} : { airportTerminalId: null, flightNumber: "" }),
        }),
      setAirportDirection: (airportDirection) =>
        set({
          airportDirection,
          ...(airportDirection === "dropoff" ? { flightNumber: "" } : {}),
        }),
      setAirportTerminalId: (airportTerminalId) =>
        set(() => {
          const normalizedTerminalId = isActiveAirportTerminalId(airportTerminalId)
            ? airportTerminalId
            : null;

          return {
            airportTerminalId: normalizedTerminalId,
            ...(normalizedTerminalId ? {} : { flightNumber: "" }),
          };
        }),
      setFlightNumber: (flightNumber) =>
        set({ flightNumber: flightNumber.slice(0, MAX_FLIGHT_NUMBER_LENGTH) }),
      setPaymentMethod: (paymentMethod) => set((state) => ({
        paymentMethod: paymentMethod === "online" || (paymentMethod === "cabcharge" && state.vehicle !== PREMIUM_VEHICLE_NAME)
          ? "pay_to_driver"
          : paymentMethod,
      })),
      setVehicle: (vehicle, preference = null) =>
        set((state) => {
          if (
            !isKnownVehicleName(vehicle) ||
            getDisallowedVehicles(state.passengerCount).includes(vehicle)
          ) {
            return {};
          }

          return {
            vehicle,
            ...(vehicle !== PREMIUM_VEHICLE_NAME && state.paymentMethod === "cabcharge" ? { paymentMethod: "pay_to_driver" as const } : {}),
            vehiclePreference: normalizeVehiclePreference(preference, vehicle),
            vehicleToRestore: null,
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
            ...(vehicleSelection.vehicle !== PREMIUM_VEHICLE_NAME && state.paymentMethod === "cabcharge" ? { paymentMethod: "pay_to_driver" as const } : {}),
            vehicleToRestore: vehicleSelection.vehicleToRestore,
            vehiclePreference:
              vehicleSelection.vehicle === state.vehicle ? state.vehiclePreference : null,
            bookFullVehicle: false,
          };
        }),
      setLuggage: (nextLuggage) =>
        set(() => {
          const luggage = normalizeLuggage(nextLuggage);
          return {
            luggage,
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
            ...(vehicleSelection.vehicle !== PREMIUM_VEHICLE_NAME && state.paymentMethod === "cabcharge" ? { paymentMethod: "pay_to_driver" as const } : {}),
            vehicleToRestore: vehicleSelection.vehicleToRestore,
            vehiclePreference:
              vehicleSelection.vehicle === state.vehicle ? state.vehiclePreference : null,
          };
        }),
      setBabySeat: (babySeat) =>
        set({
          babySeat,
        }),
      setContact: (contact) =>
        set((state) => ({ contact: { ...state.contact, ...contact } })),
      setNotes: (notes) => set({ notes: notes.slice(0, MAX_BOOKING_NOTES_LENGTH) }),
      setLegalAccepted: (legalAccepted) => set({ legalAccepted }),
      setRouteMetrics: (distanceKm, routeDurationText) =>
        set({
          routeDistanceKm: distanceKm,
          routeDurationText,
        }),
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
        set(getInitialRuntimeState()),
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
        routeDistanceKm: null,
        routeDurationText: null,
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
