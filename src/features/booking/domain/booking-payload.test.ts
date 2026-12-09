import { describe, expect, it } from "vitest";
import type { Location } from "@/features/booking/types/booking";
import {
  BookingPayloadError,
  buildVeloraBookingRequest,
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
    paymentMethod: "pay_to_driver",
    vehicle: "Sedan",
    vehiclePreference: null,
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

const requestId = "test-request-id";
const buildBookingPayload = (trip: BookingPayloadSource) => buildVeloraBookingRequest(trip, requestId);

describe("booking payload construction", () => {
  it("sends an unpriced trip payload to dispatch", () => {
    const payload = buildBookingPayload(source());

    expect(payload).toMatchObject({
      requestId,
      pickup,
      destination,
      stops: [],
      bookingType: "now",
      scheduledAt: null,
        paymentMethod: "pay_to_driver",
      vehicle: "Sedan",
      passengerCount: 1,
      luggage: 0,
      bookFullVehicle: false,
      babySeat: false,
      airportDirection: null,
      airportTerminalId: null,
      notes: "Meet near the entrance.",
      legalAccepted: true,
    });
    expect(payload).not.toHaveProperty("clientEstimatedFareCents");
    expect(payload.contact.phoneE164).toBe("+61412345678");
  });

  it("adds the preferred vehicle line to the dispatch notes", () => {
    const withPreference = source({
      vehicle: "Premium",
      vehiclePreference: "Rolls-Royce Ghost",
    });
    expect(buildBookingPayload(withPreference).notes).toBe(
      "Preferred vehicle: Rolls-Royce Ghost\nMeet near the entrance.",
    );

    const withFlightAndPreference = source({
      airportMode: true,
      airportDirection: "pickup",
      airportTerminalId: "t1-international",
      flightNumber: "QF123",
      vehicle: "Premium",
      vehiclePreference: "Rolls-Royce Ghost",
    });
    expect(buildBookingPayload(withFlightAndPreference).notes).toBe(
      "Flight: QF123\nPreferred vehicle: Rolls-Royce Ghost\nMeet near the entrance.",
    );

    expect(buildBookingPayload(source()).notes).toBe("Meet near the entrance.");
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

  it.each(["pay_card_to_driver", "pay_to_driver", "cabcharge"] as const)(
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
