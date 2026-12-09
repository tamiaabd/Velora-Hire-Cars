import { describe, expect, it } from "vitest";
import { toSydneyDateTimeLocalValue } from "@/features/booking/lib/fare-config";
import type { Location } from "@/features/booking/types/booking";
import {
  getBookingIssues,
  getBookingSectionCompletion,
  ONLINE_AUTHORIZATION_MAX_MS,
  type BookingValidationState,
} from "./booking-validation";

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

function validState(overrides: Partial<BookingValidationState> = {}): BookingValidationState {
  return {
    pickup,
    destination,
    stops: [],
    routeDistanceKm: 8,
    bookingType: "now",
    scheduledAt: "",
    airportMode: false,
    airportDirection: "pickup",
    airportTerminalId: null,
    flightNumber: "",
    passengerCount: 1,
    luggage: 0,
    vehicle: "Sedan",
    vehiclePreference: null,
    contact: {
      name: "Taylor Example",
      countryIso: "AU",
      countryCode: "+61",
      phone: "0412345678",
      email: "taylor@example.com",
    },
    notes: "",
    paymentMethod: "pay_to_driver",
    legalAccepted: true,
    ...overrides,
  };
}

describe("aggregate booking validation", () => {
  it("returns field-keyed issues in visible section order", () => {
    const issues = getBookingIssues(
      validState({
        pickup: null,
        destination: null,
        stops: [{ key: "first", location: null }],
        bookingType: "later",
        scheduledAt: "",
        contact: { name: "", countryCode: "+61", phone: "", email: "bad" },
        legalAccepted: false,
      }),
    );

    expect(issues.map((item) => item.code)).toEqual([
      "journey.pickup.required",
      "journey.destination.required",
      "journey.stop.incomplete",
      "date-time.scheduled-at.required",
      "contact.name.required",
      "contact.phone.required",
      "contact.email.invalid",
      "consent.legal.required",
    ]);
    expect(issues[2]).toMatchObject({
      field: "stop-first",
      targetId: "stop-first",
      section: "journey",
    });
  });

  it("checks conditional airport pickup flight details but ignores hidden flight text", () => {
    expect(
      getBookingIssues(
        validState({
          airportMode: true,
          airportDirection: "pickup",
          airportTerminalId: "t1-international",
        }),
      ).map((item) => item.code),
    ).toContain("journey.flight-number.required");

    expect(
      getBookingIssues(
        validState({
          airportMode: false,
          airportDirection: "pickup",
          airportTerminalId: "t1-international",
          flightNumber: "QF123",
        }),
      ),
    ).toEqual([]);
  });

  it("validates capacity and luggage corruption defensively", () => {
    const issues = getBookingIssues(
      validState({
        passengerCount: 8,
        vehicle: "Maxi",
        luggage: 8 as never,
      }),
    );

    expect(issues.map((item) => item.code)).toEqual([
      "requirements.luggage.invalid",
      "vehicle-fare.vehicle.capacity",
    ]);
  });

  it("enforces past, 90-day, and six-day online-payment boundaries", () => {
    const now = Date.UTC(2026, 6, 22, 0, 0);
    const past = toSydneyDateTimeLocalValue(new Date(now - 60_000));
    const afterSixDays = toSydneyDateTimeLocalValue(
      new Date(now + ONLINE_AUTHORIZATION_MAX_MS + 60_000),
    );
    const afterNinetyDays = toSydneyDateTimeLocalValue(
      new Date(now + 91 * 24 * 60 * 60 * 1000),
    );

    expect(
      getBookingIssues(validState({ bookingType: "later", scheduledAt: past }), { now }).map(
        (item) => item.code,
      ),
    ).toContain("date-time.scheduled-at.past");
    expect(
      getBookingIssues(
        validState({
          bookingType: "later",
          scheduledAt: afterSixDays,
          paymentMethod: "online",
        }),
        { now },
      ).map((item) => item.code),
    ).toContain("payment.online.outside-authorization-window");
    expect(
      getBookingIssues(
        validState({ bookingType: "later", scheduledAt: afterNinetyDays }),
        { now },
      ).map((item) => item.code),
    ).toContain("date-time.scheduled-at.too-far");
  });

  it("derives non-gating section completion from aggregate issues", () => {
    const completion = getBookingSectionCompletion(
      validState({ contact: { name: "", countryCode: "+61", phone: "", email: "" } }),
    );

    expect(completion.journey).toBe(true);
    expect(completion.contact).toBe(false);
    expect(completion.consent).toBe(true);
  });

  it("links route readiness and combined flight-note limits to recoverable targets", () => {
    const routeIssue = getBookingIssues(validState({ routeDistanceKm: null }))[0];
    expect(routeIssue).toMatchObject({
      code: "journey.route.not-ready",
      field: "route",
      targetId: "booking-route-status",
    });

    const notesIssue = getBookingIssues(
      validState({
        airportMode: true,
        airportDirection: "pickup",
        airportTerminalId: "t1-international",
        flightNumber: "QF123",
        notes: "x".repeat(320),
      }),
    ).find((item) => item.field === "notes");
    expect(notesIssue).toMatchObject({
      code: "instructions.notes.too-long",
      targetId: "driver-notes",
    });
  });
});
