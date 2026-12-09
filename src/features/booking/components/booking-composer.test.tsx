// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useBookingStore } from "@/features/booking/store/booking-store";
import { BookingComposer } from "./booking-composer";

const mocks = vi.hoisted(() => ({ submit: vi.fn(), preview: vi.fn() }));
vi.mock("@/features/booking/lib/booking-service", () => ({
  submitVeloraBooking: mocks.submit,
  getVeloraFarePreview: mocks.preview,
}));

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
});

afterEach(() => {
  cleanup();
  mocks.submit.mockReset();
  mocks.preview.mockReset();
  useBookingStore.getState().resetBooking();
  sessionStorage.clear();
  vi.unstubAllGlobals();
});

it("refreshes the estimated fare and reviews it without sending customer-entered pricing", async () => {
  const user = userEvent.setup();
  const pickup = { id: "pickup", address: "Sydney Airport, Mascot NSW", label: "Sydney Airport", lat: -33.94, lng: 151.17 };
  const destination = { id: "destination", address: "Sydney NSW", label: "Sydney CBD", lat: -33.86, lng: 151.21 };
  useBookingStore.setState({
    pickup,
    destination,
    contact: { name: "Taylor", phone: "0412345678", countryIso: "AU", countryCode: "+61", email: "" },
  });
  mocks.submit.mockRejectedValueOnce(new Error("Temporary connection error")).mockResolvedValueOnce({
    backend: "shared", bookingId: "booking-1", displayId: "VEL-1", status: "pending",
    paymentStatus: "pay_to_driver", paymentMethod: "pay_card_to_driver", cancelToken: "safe-token", fareCents: 6725,
  });
  mocks.preview.mockImplementation(async ({ vehicle }) => ({
    fareCents: vehicle === "Premium" ? 6725 : 5425,
    routeDistanceKm: 12.4,
    routeDurationText: "22 mins",
    fareBreakdown: { calculatedFareCents: 6100, minimumAdjustmentCents: 0, eveningSurchargeCents: 0, airportPickupTollCents: 625 },
  }));
  render(<BookingComposer />);

  expect(await screen.findByText(/AUD\s54\.25/)).toBeTruthy();
  expect((screen.getByLabelText("Contact number") as HTMLInputElement).value).toContain("0412345678");
  expect(screen.queryByText("Cabcharge")).toBeNull();
  expect(screen.queryByRole("checkbox", { name: "Child seat" })).toBeNull();
  await user.click(screen.getByRole("button", { name: "Trip options" }));
  expect(screen.queryByRole("checkbox", { name: "Book full vehicle" })).toBeNull();
  expect(screen.queryByRole("checkbox", { name: "Wheelchair-accessible vehicle" })).toBeNull();
  await user.click(screen.getByRole("checkbox", { name: "Child seat" }));
  expect(useBookingStore.getState().babySeat).toBe(true);
  await user.selectOptions(screen.getByLabelText("Vehicle"), "Premium");
  expect(screen.getByRole("option", { name: "Cabcharge" })).toBeTruthy();
  await user.selectOptions(screen.getByLabelText("Payment preference"), "pay_card_to_driver");

  await user.click(screen.getByRole("button", { name: "Review request" }));
  expect(screen.getByRole("heading", { name: "Review request" })).toBeTruthy();
  expect(screen.getByText("Credit/debit card")).toBeTruthy();
  expect(screen.queryByText(/AUD\s54\.25/)).toBeNull();
  expect(await screen.findByText(/AUD\s67\.25/)).toBeTruthy();
  expect(mocks.preview).toHaveBeenLastCalledWith(expect.objectContaining({ vehicle: "Premium", babySeat: true }));
  expect(mocks.preview.mock.lastCall?.[0]).not.toHaveProperty("contact");
  await user.click(screen.getByRole("button", { name: "Edit details" }));
  expect((screen.getByLabelText("Payment preference") as HTMLSelectElement).value).toBe("pay_card_to_driver");
  await user.click(screen.getByRole("button", { name: "Review request" }));
  await user.click(screen.getByRole("checkbox", { name: /I accept/ }));

  await user.click(screen.getByRole("button", { name: "Send booking request" }));
  expect(await screen.findByText("Temporary connection error")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Send booking request" }));
  await waitFor(() => expect(useBookingStore.getState().submittedBooking?.displayId).toBe("VEL-1"));
  expect(useBookingStore.getState().submittedBooking?.fareCents).toBe(6725);
  const [first, retry] = mocks.submit.mock.calls.map(([request]) => request);
  expect(first).toEqual(retry);
  expect(first).toMatchObject({ pickup, destination, paymentMethod: "pay_card_to_driver", legalAccepted: true });
  expect(first).not.toHaveProperty("clientEstimatedFareCents");
  expect(first).not.toHaveProperty("fare");
});
