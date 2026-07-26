import { describe, expect, it } from "vitest";
import type { Location } from "@/features/booking/types/booking";
import {
  BookingPayloadError,
  buildBookingPayload,
  composeBookingNotes,
  type BookingPayloadSource,
} from "./booking-payload";

const pickup: Location = {
  id: "pickup",
  label: "Sydney CBD",
  address: "Sydney NSW, Australia",
  lat: -33.8688,
  lng: 151.2093,
};
const destination: Location = {
  id: "destination",
  label: "North Sydney",
  address: "North Sydney NSW, Australia",
  lat: -33.839,
  lng: 151.207,
};

function source(overrides: Partial<BookingPayloadSource> = {}): BookingPayloadSource {
  return {
    pickup,
    destination,
    stops: [],
    bookingType: "now",
    scheduledAt: "2026-08-01T12:00",
    fixedPrice: true,
    paymentMethod: "pay_to_driver",
    fare: 52.25,
    vehicle: "Sedan",
    passengerCount: 1,
    luggage: 0,
    bookFullVehicle: false,
    babySeat: false,
    airportMode: false,
    airportDirection: "pickup",
    airportTerminalId: null,
    flightNumber: "",
    contact: {
      name: "Taylor Example",
      countryIso: "AU",
      countryCode: "+61",
      phone: "0412345678",
      email: "taylor@example.com",
    },
    notes: "Meet near the entrance.",
    legalAccepted: true,
    ...overrides,
  };
}

describe("booking payload construction", () => {
  it("preserves the existing standard payload contract", () => {
    const payload = buildBookingPayload(source(), { analyticsSessionId: "session-id" });

    expect(payload).toMatchObject({
      analyticsSessionId: "session-id",
      pickup,
      destination,
      stops: [],
      bookingType: "now",
      scheduledAt: null,
      fixedPrice: true,
      paymentMethod: "pay_to_driver",
      vehicle: "Sedan",
      passengerCount: 1,
      luggage: 0,
      bookFullVehicle: false,
      babySeat: false,
      airportDirection: null,
      airportTerminalId: null,
      clientEstimatedFareCents: 5225,
      notes: "Meet near the entrance.",
      legalAccepted: true,
    });
    expect(payload.contact.phoneE164).toBe("+61412345678");
  });

  it("includes flight text only for an active terminal pickup", () => {
    const active = source({
      airportMode: true,
      airportDirection: "pickup",
      airportTerminalId: "t1-international",
      flightNumber: " QF123 ",
    });
    expect(buildBookingPayload(active).notes).toBe(
      "Flight: QF123\nMeet near the entrance.",
    );

    for (const stale of [
      source({
        airportMode: false,
        airportDirection: "pickup",
        airportTerminalId: "t1-international",
        flightNumber: "QF123",
      }),
      source({
        airportMode: true,
        airportDirection: "dropoff",
        airportTerminalId: "t1-international",
        flightNumber: "QF123",
      }),
      source({
        airportMode: true,
        airportDirection: "pickup",
        airportTerminalId: null,
        flightNumber: "QF123",
      }),
    ]) {
      expect(composeBookingNotes(stale)).toBe("Meet near the entrance.");
      expect(buildBookingPayload(stale).notes).toBe("Meet near the entrance.");
    }
  });

  it.each(["online", "pay_to_driver", "cabcharge"] as const)(
    "preserves later, multi-stop, full-vehicle, and %s payment fields",
    (paymentMethod) => {
      const stop: Location = {
        id: "stop",
        label: "Barangaroo",
        address: "Barangaroo NSW, Australia",
        lat: -33.8608,
        lng: 151.2017,
      };
      const payload = buildBookingPayload(
        source({
          stops: [{ key: "stop-1", location: stop }],
          bookingType: "later",
          scheduledAt: "2026-08-01T12:00",
          paymentMethod,
          passengerCount: 4,
          luggage: 7,
          bookFullVehicle: true,
          babySeat: true,
          airportMode: true,
          airportDirection: "dropoff",
          airportTerminalId: "t2-domestic",
          flightNumber: "stale-flight",
        }),
      );

      expect(payload).toMatchObject({
        stops: [stop],
        bookingType: "later",
        scheduledAt: "2026-08-01T12:00",
        paymentMethod,
        passengerCount: 4,
        luggage: 7,
        bookFullVehicle: true,
        babySeat: true,
        airportDirection: "dropoff",
        airportTerminalId: "t2-domestic",
        notes: "Meet near the entrance.",
      });
    },
  );

  it("rejects empty stops and combined instructions beyond the server limit", () => {
    expect(() =>
      buildBookingPayload(source({ stops: [{ key: "empty", location: null }] })),
    ).toThrowError(BookingPayloadError);

    expect(() =>
      buildBookingPayload(
        source({
          airportMode: true,
          airportDirection: "pickup",
          airportTerminalId: "t1-international",
          flightNumber: "QF123",
          notes: "x".repeat(320),
        }),
      ),
    ).toThrowError(/including flight details/);
  });
});
