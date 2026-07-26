"use client";

import { useEffect, useState } from "react";
import { useBookingStore } from "@/features/booking/store/booking-store";
import type { BookingCheckoutResult } from "@/features/booking/types/booking";

export type BookingReturnState =
  | { kind: "none" }
  | { kind: "checkout-returned"; bookingId: string }
  | { kind: "checkout-exited"; bookingId: string }
  | { kind: "recovery-unavailable"; bookingId: string };

export function interpretBookingReturn(
  url: URL,
  recovered: BookingCheckoutResult | null,
): BookingReturnState {
  const bookingId = url.searchParams.get("booking_id")?.trim() ?? "";
  const hasCheckoutSession = Boolean(url.searchParams.get("checkout_session_id")?.trim());
  const checkoutCancelled = url.searchParams.get("checkout_cancelled") === "1";

  if (!bookingId || (!hasCheckoutSession && !checkoutCancelled)) {
    return { kind: "none" };
  }

  if (!recovered || recovered.bookingId !== bookingId) {
    return { kind: "recovery-unavailable", bookingId };
  }

  return checkoutCancelled
    ? { kind: "checkout-exited", bookingId }
    : { kind: "checkout-returned", bookingId };
}

function readAndCleanReturn(): BookingReturnState {
  const url = new URL(window.location.href);
  const result = interpretBookingReturn(url, useBookingStore.getState().submittedBooking);

  if (result.kind === "none") return result;

  url.searchParams.delete("booking_id");
  url.searchParams.delete("checkout_session_id");
  url.searchParams.delete("checkout_cancelled");
  window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);

  return result;
}

export function useBookingReturn() {
  const [returnState, setReturnState] = useState<BookingReturnState>({ kind: "none" });

  useEffect(() => {
    if (useBookingStore.persist.hasHydrated()) {
      window.queueMicrotask(() => setReturnState(readAndCleanReturn()));
      return;
    }

    return useBookingStore.persist.onFinishHydration(() => {
      setReturnState(readAndCleanReturn());
    });
  }, []);

  return returnState;
}
