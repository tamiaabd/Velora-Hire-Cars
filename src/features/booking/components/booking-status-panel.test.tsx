// @vitest-environment jsdom

import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  status: "payment_pending" as
    | "payment_pending"
    | "pending"
    | "accepted"
    | "rejected"
    | "completed"
    | "cancelled"
    | "tomorrow"
    | "future",
  paymentStatus: "checkout_created" as
    | "checkout_created"
    | "authorized"
    | "expired"
    | "authorization_cancelled"
    | "capturing"
    | "captured"
    | "capture_failed"
    | "payment_failed"
    | "pay_to_driver",
  hasCancelToken: true,
  hasCheckoutUrl: true,
  sharedBooking: false,
  resetBooking: vi.fn(),
  cancelSubmittedBooking: vi.fn(async () => true),
}));

vi.mock("@/features/booking/hooks/use-booking-status", () => ({
  useBookingStatus: () => ({
    submittedBooking: {
      bookingId: "booking-1",
      displayId: "NST-0001",
      ...(mocks.sharedBooking ? { backend: "shared", fareCents: 5825 } : {}),
      ...(mocks.hasCheckoutUrl
        ? { checkoutUrl: "https://checkout.stripe.com/c/pay/test" }
        : {}),
      ...(mocks.hasCancelToken ? { cancelToken: "cancel-token" } : {}),
      status: mocks.status,
      paymentStatus: mocks.paymentStatus,
      paymentMethod: "online",
      fare: 58.25,
      currency: "AUD",
      routeDistanceKm: 11.2,
      routeDurationText: "24 mins",
    },
    statusError: null,
    cancelError: null,
    isCancelling: false,
    cancelSubmittedBooking: mocks.cancelSubmittedBooking,
  }),
}));

vi.mock("@/features/booking/store/booking-store", () => ({
  useBookingStore: (selector: (state: { resetBooking: () => void }) => unknown) =>
    selector({ resetBooking: mocks.resetBooking }),
}));

vi.mock("@/features/company-content/use-company-content", () => ({
  useCompanyContent: () => ({
    content: { pages: { driverBehaviour: { title: "Driver guidance", sections: [] } } },
  }),
}));

vi.mock("@/features/company-content/components/editable-copy", () => ({
  EditableCopy: () => null,
}));

vi.mock("@/features/company-content/business-info", () => ({
  businessInfo: { phone: "+61200000000", phoneDisplay: "02 0000 0000", whatsappUrl: "https://wa.me/61200000000" },
}));

import { BookingStatusPanel } from "./booking-status-panel";

beforeEach(() => {
  mocks.status = "payment_pending";
  mocks.paymentStatus = "checkout_created";
  mocks.hasCancelToken = true;
  mocks.hasCheckoutUrl = true;
  mocks.sharedBooking = false;
  mocks.resetBooking.mockReset();
  mocks.cancelSubmittedBooking.mockReset();
  mocks.cancelSubmittedBooking.mockResolvedValue(true);
});

afterEach(cleanup);

describe("BookingStatusPanel controls", () => {
  it("shows the server fare on a Velora request receipt", () => {
    mocks.sharedBooking = true;
    mocks.status = "pending";
    mocks.paymentStatus = "pay_to_driver";
    render(<BookingStatusPanel returnState={{ kind: "none" }} />);

    expect(screen.getByText(/AUD\s58\.25/)).toBeTruthy();
  });

  it("keeps legacy cancellation and new booking available without exposing amounts or checkout", async () => {
    const user = userEvent.setup();
    render(<BookingStatusPanel returnState={{ kind: "checkout-exited", bookingId: "booking-1" }} />);

    expect(screen.queryByRole("button", { name: "Continue secure payment" })).toBeNull();
    expect(screen.getByText(/contact dispatch for help with payment/i)).toBeTruthy();
    expect(screen.queryByText(/58.25|confirmed fare/i)).toBeNull();

    await user.click(screen.getByRole("button", { name: "New booking" }));
    expect(mocks.resetBooking).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Cancel booking" }));
    const dialog = screen.getByRole("dialog", { name: "Cancel this booking?" });
    await user.click(within(dialog).getByRole("button", { name: "Cancel booking" }));
    await waitFor(() => expect(mocks.cancelSubmittedBooking).toHaveBeenCalledTimes(1));
  });

  it("hides private cancellation and checkout controls when server state disallows them", () => {
    mocks.status = "accepted";
    mocks.paymentStatus = "captured";
    render(<BookingStatusPanel returnState={{ kind: "none" }} />);

    expect(screen.queryByRole("button", { name: "Continue secure payment" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Cancel booking" })).toBeNull();
    expect(screen.getByRole("button", { name: "New booking" })).toBeTruthy();
  });

  it("requires a locally recovered cancellation token before showing cancellation", () => {
    mocks.hasCancelToken = false;
    render(<BookingStatusPanel returnState={{ kind: "none" }} />);

    expect(screen.queryByRole("button", { name: "Cancel booking" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Continue secure payment" })).toBeNull();
  });
});
