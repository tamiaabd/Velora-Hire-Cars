import { describe, expect, it } from "vitest";
import type { BookingCheckoutResult, Location } from "@/features/booking/types/booking";
import {
  BOOKING_PERSISTENCE_VERSION,
  createBookingPersistedState,
  migrateBookingPersistedState,
} from "./booking-persistence";

const city: Location = {
  id: "city",
  label: "Sydney CBD",
  address: "Sydney NSW, Australia",
  lat: -33.8688,
  lng: 151.2093,
};
const terminal: Location = {
  id: "terminal-t1-international",
  label: "T1 International",
  address: "Sydney Airport T1 International, Mascot NSW, Australia",
  lat: -33.9399,
  lng: 151.1753,
};
const submittedBooking: BookingCheckoutResult = {
  bookingId: "booking-1",
  displayId: "NST-0001",
  checkoutUrl: "https://checkout.stripe.com/c/pay/example",
  cancelToken: "cancel-token",
  status: "payment_pending",
  paymentStatus: "checkout_created",
  paymentMethod: "online",
  fare: 64.25,
  currency: "AUD",
  routeDistanceKm: 13.5,
  routeDurationText: "22 mins",
};

const expectedReceipt = {
  bookingId: "booking-1",
  displayId: "NST-0001",
  cancelToken: "cancel-token",
  status: "payment_pending",
  paymentStatus: "checkout_created",
  paymentMethod: "online",
};

describe("booking persistence version 20", () => {
  it("preserves the server fare for a shared Velora receipt", () => {
    const receipt = { ...expectedReceipt, backend: "shared", fareCents: 6425 };
    const state = migrateBookingPersistedState({ submittedBooking: receipt }, 20);

    expect(createBookingPersistedState(state).submittedBooking).toEqual(receipt);
  });

  it("migrates every recoverable v18 field, infers explicit terminal endpoints, and drops derived state", () => {
    const migrated = migrateBookingPersistedState(
      {
        step: 4,
        pickup: terminal,
        destination: city,
        stops: [{ key: "stop-1", location: city }],
        bookingType: "later",
        scheduledAt: "2026-08-01T10:30",
        fixedPrice: false,
        paymentMethod: "online",
        fare: 999,
        routeDistanceKm: 123,
        routeDurationText: "stale",
        fareConfig: { fareMultiplier: 99 },
        vehicle: "Wheel chair",
        vehicleToRestore: "Standard",
        passengerCount: 5,
        luggage: 7,
        bookFullVehicle: false,
        babySeat: true,
        contact: {
          name: "Taylor",
          countryIso: "AU",
          countryCode: "+61",
          phone: "0412345678",
          email: "taylor@example.com",
        },
        notes: "Call on arrival",
        legalAccepted: true,
        submittedBooking,
      },
      18,
    );

    expect(migrated).toMatchObject({
      pickup: terminal,
      destination: city,
      bookingType: "later",
      scheduledAt: "2026-08-01T10:30",
      fixedPrice: false,
      paymentMethod: "pay_to_driver",
      vehicle: "Maxi",
      vehicleToRestore: "Sedan",
      passengerCount: 5,
      luggage: 7,
      babySeat: true,
      airportMode: true,
      airportDirection: "pickup",
      airportTerminalId: "t1-international",
      flightNumber: "",
      notes: "Call on arrival",
      legalAccepted: true,
      submittedBooking: expectedReceipt,
    });
    expect("step" in migrated).toBe(false);
    expect("fare" in migrated).toBe(false);
    expect("routeDistanceKm" in migrated).toBe(false);
    expect("fareConfig" in migrated).toBe(false);
  });

  it("persists the exact v20 whitelist including airport and recovery data", () => {
    const source = migrateBookingPersistedState(
      {
        pickup: city,
        destination: terminal,
        stops: [],
        bookingType: "now",
        scheduledAt: "",
        fixedPrice: true,
        paymentMethod: "online",
        vehicle: "Sedan",
        vehicleToRestore: null,
        passengerCount: 1,
        luggage: 0,
        bookFullVehicle: false,
        babySeat: false,
        airportMode: true,
        airportDirection: "dropoff",
        airportTerminalId: "t1-international",
        flightNumber: "stale",
        contact: { name: "Taylor", countryCode: "+61", phone: "123", email: "" },
        notes: "",
        legalAccepted: true,
        submittedBooking,
      },
      BOOKING_PERSISTENCE_VERSION,
    );
    const persisted = createBookingPersistedState(source);

    expect(Object.keys(persisted).sort()).toEqual(
      [
        "airportDirection",
        "airportMode",
        "airportTerminalId",
        "babySeat",
        "bookFullVehicle",
        "bookingType",
        "contact",
        "destination",
        "fixedPrice",
        "flightNumber",
        "legalAccepted",
        "luggage",
        "notes",
        "passengerCount",
        "paymentMethod",
        "pickup",
        "scheduledAt",
        "stops",
        "submittedBooking",
        "vehicle",
        "vehiclePreference",
        "vehicleToRestore",
      ].sort(),
    );
    expect(persisted.flightNumber).toBe("");
    expect(persisted.submittedBooking).toEqual(expectedReceipt);
  });

  it("normalizes corrupt ranges and preserves the full-vehicle request", () => {
    const migrated = migrateBookingPersistedState(
      {
        passengerCount: 99,
        luggage: 99,
        vehicle: "invented limousine",
        bookFullVehicle: true,
      },
      18,
    );

    expect(migrated.passengerCount).toBe(4);
    expect(migrated.luggage).toBe(0);
    expect(migrated.vehicle).toBe("Sedan");
    expect(migrated.bookFullVehicle).toBe(true);
  });

  it("honors explicit v19 airport direction instead of re-inferring it from endpoints", () => {
    const migrated = migrateBookingPersistedState(
      {
        pickup: city,
        destination: terminal,
        airportMode: true,
        airportDirection: "pickup",
        airportTerminalId: "t2-domestic",
        flightNumber: "VA321",
      },
      BOOKING_PERSISTENCE_VERSION,
    );

    expect(migrated).toMatchObject({
      airportMode: true,
      airportDirection: "pickup",
      airportTerminalId: "t2-domestic",
      flightNumber: "VA321",
    });
  });

  it("keeps a vehicle preference only when it matches the resolved class", () => {
    expect(
      migrateBookingPersistedState(
        { vehicle: "Premium", vehiclePreference: "Rolls-Royce Ghost", passengerCount: 2 },
        BOOKING_PERSISTENCE_VERSION,
      ).vehiclePreference,
    ).toBe("Rolls-Royce Ghost");

    expect(
      migrateBookingPersistedState(
        { vehicle: "Sedan", vehiclePreference: "Rolls-Royce Ghost", passengerCount: 2 },
        BOOKING_PERSISTENCE_VERSION,
      ).vehiclePreference,
    ).toBeNull();

    expect(
      migrateBookingPersistedState(
        { vehicle: "Premium", vehiclePreference: "invented limousine", passengerCount: 2 },
        BOOKING_PERSISTENCE_VERSION,
      ).vehiclePreference,
    ).toBeNull();

    // Preference drops when the passenger count forces a class change.
    expect(
      migrateBookingPersistedState(
        { vehicle: "Premium", vehiclePreference: "Rolls-Royce Ghost", passengerCount: 6 },
        BOOKING_PERSISTENCE_VERSION,
      ),
    ).toMatchObject({ vehicle: "Maxi", vehiclePreference: null });
  });
});
