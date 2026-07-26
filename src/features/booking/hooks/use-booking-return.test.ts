import { describe, expect, it } from "vitest";
import type { BookingCheckoutResult } from "@/features/booking/types/booking";
import { interpretBookingReturn } from "./use-booking-return";

const recovered: BookingCheckoutResult = {
  bookingId: "booking-1",
  status: "payment_pending",
  paymentStatus: "checkout_created",
  paymentMethod: "online",
  fare: 42,
  currency: "AUD",
  routeDistanceKm: 8,
  routeDurationText: "15 mins",
};

describe("Stripe booking return interpretation", () => {
  it("treats success only as a returned checkout for matching local recovery", () => {
    const result = interpretBookingReturn(
      new URL("https://example.com/booking?booking_id=booking-1&checkout_session_id=cs_test"),
      recovered,
    );
    expect(result).toEqual({ kind: "checkout-returned", bookingId: "booking-1" });
    expect(recovered.paymentStatus).toBe("checkout_created");
  });

  it("distinguishes checkout exit from booking cancellation", () => {
    expect(
      interpretBookingReturn(
        new URL("https://example.com/booking?booking_id=booking-1&checkout_cancelled=1"),
        recovered,
      ),
    ).toEqual({ kind: "checkout-exited", bookingId: "booking-1" });
    expect(recovered.status).toBe("payment_pending");
  });

  it("does not reconstruct private controls for missing or mismatched recovery", () => {
    const url = new URL("https://example.com/booking?booking_id=other&checkout_session_id=cs_test");
    expect(interpretBookingReturn(url, recovered)).toEqual({
      kind: "recovery-unavailable",
      bookingId: "other",
    });
    expect(interpretBookingReturn(url, null)).toEqual({
      kind: "recovery-unavailable",
      bookingId: "other",
    });
  });

  it("ignores a booking id without a recognized Stripe marker", () => {
    expect(
      interpretBookingReturn(new URL("https://example.com/booking?booking_id=booking-1"), recovered),
    ).toEqual({ kind: "none" });
  });
});
