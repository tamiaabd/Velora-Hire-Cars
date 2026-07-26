// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  submittedBooking: {
    bookingId: "saved-booking",
    status: "payment_pending",
    paymentStatus: "checkout_created",
    paymentMethod: "online",
    fare: 48,
    currency: "AUD",
    routeDistanceKm: 9,
    routeDurationText: "18 mins",
  },
}));

vi.mock("@/features/booking/components/fare-config-sync", () => ({
  FareConfigSync: () => null,
}));
vi.mock("@/features/booking/components/booking-composer", () => ({
  BookingComposer: () => <div data-testid="booking-composer" />,
}));
vi.mock("@/features/booking/components/booking-status-panel", () => ({
  BookingStatusPanel: () => <div data-testid="booking-status-controls" />,
}));
vi.mock("@/features/booking/hooks/use-booking-preset", () => ({
  useBookingPreset: () => ({ presetNotice: null, dismissPresetNotice: vi.fn() }),
}));
vi.mock("@/features/booking/hooks/use-booking-return", () => ({
  useBookingReturn: () => ({ kind: "recovery-unavailable", bookingId: "returned-booking" }),
}));
vi.mock("@/features/booking/hooks/use-route-metrics", () => ({
  useRouteMetrics: () => ({ isCalculating: false, routeError: null }),
}));
vi.mock("@/features/booking/store/booking-store", () => ({
  useBookingStore: (selector: (state: { submittedBooking: typeof mocks.submittedBooking }) => unknown) =>
    selector({ submittedBooking: mocks.submittedBooking }),
}));

import { BookingPageClient } from "./booking-page-client";

afterEach(cleanup);

describe("BookingPageClient return recovery", () => {
  it("does not expose controls for an unrelated persisted booking", () => {
    render(<BookingPageClient />);

    expect(
      screen.getByRole("heading", { name: "We could not recover this booking on this device" }),
    ).toBeTruthy();
    expect(screen.getByText("returned-booking")).toBeTruthy();
    expect(screen.queryByTestId("booking-status-controls")).toBeNull();
    expect(screen.queryByTestId("booking-composer")).toBeNull();
    expect(screen.getByRole("button", { name: "View saved booking" })).toBeTruthy();
  });
});
