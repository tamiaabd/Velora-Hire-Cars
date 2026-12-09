"use client";

import { useCallback, useEffect, useState } from "react";
import { cancelBooking, subscribeToBookingStatus } from "@/features/booking/lib/booking-service";
import { useBookingStore } from "@/features/booking/store/booking-store";

export function useBookingStatus() {
  const submittedBooking = useBookingStore((state) => state.submittedBooking);
  const setSubmittedBookingSnapshot = useBookingStore((state) => state.setSubmittedBookingSnapshot);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    if (!submittedBooking?.bookingId) return;

    return subscribeToBookingStatus(
      submittedBooking.bookingId,
      ({ status, paymentStatus }) => setSubmittedBookingSnapshot(status, paymentStatus),
      (error) => setStatusError(error.message),
      submittedBooking.backend,
    );
  }, [setSubmittedBookingSnapshot, submittedBooking?.bookingId, submittedBooking?.backend]);

  const cancelSubmittedBooking = useCallback(async () => {
    const current = useBookingStore.getState().submittedBooking;
    if (!current?.cancelToken || isCancelling) return false;

    setIsCancelling(true);
    setCancelError(null);
    try {
      const result = await cancelBooking(current.bookingId, current.cancelToken, current.backend);
      useBookingStore.getState().setSubmittedBookingSnapshot(result.status, result.paymentStatus);
      return true;
    } catch (error) {
      setCancelError(error instanceof Error ? error.message : "Unable to cancel this booking.");
      return false;
    } finally {
      setIsCancelling(false);
    }
  }, [isCancelling]);

  return {
    submittedBooking,
    statusError,
    cancelError,
    isCancelling,
    cancelSubmittedBooking,
  };
}
