"use client";

import { useEffect } from "react";

export function getLegacyBookingReturnTarget(current: URL): string | null {
  const bookingId = current.searchParams.get("booking_id")?.trim();
  const checkoutSessionId = current.searchParams.get("checkout_session_id")?.trim();
  const hasSuccess = Boolean(checkoutSessionId);
  const hasCancellation = current.searchParams.get("checkout_cancelled") === "1";

  if (!bookingId || (!hasSuccess && !hasCancellation)) return null;

  const next = new URL("/booking", current.origin);
  next.searchParams.set("booking_id", bookingId);
  if (checkoutSessionId) next.searchParams.set("checkout_session_id", checkoutSessionId);
  if (hasCancellation) next.searchParams.set("checkout_cancelled", "1");

  return `${next.pathname}${next.search}`;
}

export function LegacyBookingReturnBridge() {
  useEffect(() => {
    const current = new URL(window.location.href);
    const target = getLegacyBookingReturnTarget(current);
    if (target) window.location.replace(target);
  }, []);

  return null;
}
