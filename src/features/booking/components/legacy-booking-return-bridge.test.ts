import { describe, expect, it } from "vitest";
import { getLegacyBookingReturnTarget } from "./legacy-booking-return-bridge";

describe("legacy booking return bridge", () => {
  it("forwards only the recognized successful Checkout parameters", () => {
    const target = getLegacyBookingReturnTarget(
      new URL(
        "https://example.com/?booking_id=booking-1&checkout_session_id=cs_test_123&utm_source=stripe&cancelToken=private",
      ),
    );

    expect(target).toBe(
      "/booking?booking_id=booking-1&checkout_session_id=cs_test_123",
    );
  });

  it("forwards Checkout exit without treating it as booking cancellation", () => {
    expect(
      getLegacyBookingReturnTarget(
        new URL("https://example.com/?booking_id=booking-2&checkout_cancelled=1"),
      ),
    ).toBe("/booking?booking_id=booking-2&checkout_cancelled=1");
  });

  it("ignores incomplete and unrelated query strings", () => {
    expect(
      getLegacyBookingReturnTarget(
        new URL("https://example.com/?booking_id=booking-3&utm_source=campaign"),
      ),
    ).toBeNull();
    expect(
      getLegacyBookingReturnTarget(
        new URL("https://example.com/?checkout_session_id=cs_test_123"),
      ),
    ).toBeNull();
  });
});
