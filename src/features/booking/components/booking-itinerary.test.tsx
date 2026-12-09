// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { useBookingStore } from "@/features/booking/store/booking-store";
import { BookingItinerary } from "./booking-itinerary";

afterEach(() => {
  cleanup();
  useBookingStore.getState().resetBooking();
});

it("reviews trip details and payment preference without displaying fare data", () => {
  useBookingStore.setState({
    pickup: { id: "pickup", label: "Sydney Airport", address: "Sydney Airport T1", lat: -33.94, lng: 151.17 },
    destination: { id: "destination", label: "Sydney CBD", address: "Sydney CBD", lat: -33.86, lng: 151.21 },
    vehicle: "Premium",
    vehiclePreference: "Mercedes-Benz S-Class",
    babySeat: true,
    paymentMethod: "cabcharge",
    contact: { name: "Taylor", phone: "0412345678", countryCode: "+61", email: "" },
  });
  render(<BookingItinerary />);
  expect(screen.getByRole("heading", { name: "Review request" })).toBeTruthy();
  expect(screen.getByText("Sydney Airport T1")).toBeTruthy();
  expect(screen.getByText("Sydney CBD")).toBeTruthy();
  expect(screen.getByText(/Preferred vehicle: Mercedes-Benz S-Class/)).toBeTruthy();
  expect(screen.getByText("Taylor")).toBeTruthy();
  expect(screen.getByText("Cabcharge")).toBeTruthy();
  expect(screen.queryByText(/fare|AUD|\$/i)).toBeNull();
});
