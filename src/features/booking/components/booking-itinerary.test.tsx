// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { RouteMetricsState } from "@/features/booking/hooks/use-route-metrics";
import type { BookingType, Location } from "@/features/booking/types/booking";

const baseState = {
  pickup: null as Location | null,
  destination: null as Location | null,
  stops: [] as Array<{ key: string; location: Location | null }>,
  bookingType: "now" as BookingType,
  scheduledAt: "",
  passengerCount: 1 as const,
  luggage: 0 as const,
  babySeat: false,
  bookFullVehicle: false,
  vehicle: "Sedan",
  fare: 0,
  routeDistanceKm: null as number | null,
  routeDurationText: null as string | null,
  paymentMethod: "online" as const,
};

let mockState = { ...baseState };

vi.mock("@/features/booking/store/booking-store", () => ({
  useBookingStore: (selector: (state: typeof baseState) => unknown) => selector(mockState),
}));

import { BookingItinerary } from "./booking-itinerary";

afterEach(() => {
  cleanup();
  mockState = { ...baseState };
});

const idle: RouteMetricsState = { isCalculating: false, routeError: null };

function location(id: string, source: Location["source"] = "places"): Location {
  return { id, address: id, label: id, lat: 0, lng: 0, source };
}

function futureDateTimeLocal(daysAhead: number): string {
  const d = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

describe("BookingItinerary states", () => {
  it("prompts for pickup and destination when the journey is empty", () => {
    render(<BookingItinerary ready={false} routeState={idle} />);
    expect(screen.getByText("Add a pickup and destination to estimate the fare.")).toBeTruthy();
  });

  it("shows a calculating message while the route is being calculated", () => {
    mockState = { ...baseState, pickup: location("p"), destination: location("d") };
    render(<BookingItinerary ready={false} routeState={{ isCalculating: true, routeError: null }} />);
    expect(screen.getByText("Calculating route…")).toBeTruthy();
  });

  it("shows a route-unavailable message when routing fails", () => {
    render(<BookingItinerary ready={false} routeState={{ isCalculating: false, routeError: "failed" }} />);
    expect(screen.getByText(/Route unavailable/)).toBeTruthy();
  });

  it("warns about a manually entered, unverified address", () => {
    mockState = { ...baseState, pickup: location("somewhere", "manual") };
    render(<BookingItinerary ready={false} routeState={idle} />);
    expect(screen.getByText(/Verifying the manually entered address/)).toBeTruthy();
  });

  it("shows the estimate and distance once a route resolves", () => {
    mockState = {
      ...baseState,
      pickup: location("p"),
      destination: location("d"),
      fare: 42.5,
      routeDistanceKm: 12.3,
      routeDurationText: "20 mins",
    };
    render(<BookingItinerary ready routeState={idle} />);
    expect(screen.getByText("$42.50")).toBeTruthy();
    expect(screen.getByText(/12\.3 km/)).toBeTruthy();
    expect(screen.queryByText(/Add a pickup/)).toBeNull();
  });

  it("flags online payment when the scheduled time is out of range", () => {
    mockState = {
      ...baseState,
      bookingType: "later",
      scheduledAt: futureDateTimeLocal(10),
      paymentMethod: "online",
    };
    render(<BookingItinerary ready={false} routeState={idle} />);
    expect(screen.getByText("Online authorization is unavailable for this pickup time.")).toBeTruthy();
  });
});
