"use client";

import { doc, onSnapshot } from "firebase/firestore";
import type { Unsubscribe } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { getClientDb, getClientFunctions } from "@/lib/firebase";
import { getSharedDb, getSharedFunctions } from "@/lib/shared-firebase";
import { isBookingFareCents } from "@/features/booking/domain/booking-fare";
import type {
  BookingReceipt,
  BookingCancelResult,
  BookingPaymentStatus,
  VeloraBookingRequest,
  VeloraFarePreview,
  VeloraFarePreviewRequest,
  BookingStatus,
  BookingStatusSnapshot,
  BookingStatusUpdateResult,
  DispatchBookingStatus,
  PaymentMethod,
} from "@/features/booking/types/booking";

const bookingStatusValues: BookingStatus[] = [
  "payment_pending",
  "pending",
  "accepted",
  "rejected",
  "completed",
  "cancelled",
  "tomorrow",
  "future",
];

const bookingPaymentStatusValues: BookingPaymentStatus[] = [
  "checkout_created",
  "authorized",
  "expired",
  "authorization_cancelled",
  "capturing",
  "captured",
  "capture_failed",
  "payment_failed",
  "pay_to_driver",
];

const paymentMethodValues: PaymentMethod[] = ["online", "pay_to_driver", "pay_card_to_driver", "cabcharge"];

function isBookingStatus(value: unknown): value is BookingStatus {
  return bookingStatusValues.includes(value as BookingStatus);
}

function isBookingPaymentStatus(value: unknown): value is BookingPaymentStatus {
  return bookingPaymentStatusValues.includes(value as BookingPaymentStatus);
}

function isPaymentMethod(value: unknown): value is PaymentMethod {
  return paymentMethodValues.includes(value as PaymentMethod);
}

export async function getVeloraFarePreview(payload: VeloraFarePreviewRequest): Promise<VeloraFarePreview> {
  const preview = httpsCallable<VeloraFarePreviewRequest, VeloraFarePreview>(
    getSharedFunctions(), "previewVeloraFare", { timeout: 20_000 },
  );
  const { data } = await preview(payload);
  if (!isBookingFareCents(data?.fareCents) || !Number.isFinite(data.routeDistanceKm) || !data.fareBreakdown) {
    throw new Error("We could not verify the fare estimate.");
  }
  return data;
}

export async function submitVeloraBooking(payload: VeloraBookingRequest): Promise<BookingReceipt> {
  const submit = httpsCallable<VeloraBookingRequest, unknown>(getSharedFunctions(), "submitVeloraBooking");
  const { data } = await submit(payload);
  const receipt = data as Partial<BookingReceipt> | null;
  if (!receipt || typeof receipt.bookingId !== "string" || typeof receipt.displayId !== "string" ||
    typeof receipt.cancelToken !== "string" || !isBookingStatus(receipt.status) ||
    !isBookingPaymentStatus(receipt.paymentStatus) || !isPaymentMethod(receipt.paymentMethod)) {
    throw new Error("We could not verify the booking response. Try sending the request again.");
  }
  return {
    backend: "shared",
    bookingId: receipt.bookingId,
    displayId: receipt.displayId,
    cancelToken: receipt.cancelToken,
    ...(isBookingFareCents(receipt.fareCents) ? { fareCents: receipt.fareCents } : {}),
    status: receipt.status,
    paymentStatus: receipt.paymentStatus,
    paymentMethod: receipt.paymentMethod,
  };
}

export async function updateBookingStatus(
  bookingId: string,
  status: DispatchBookingStatus,
  taxiNumber?: string,
): Promise<BookingStatusUpdateResult> {
  const updateStatus = httpsCallable<
    { bookingId: string; status: DispatchBookingStatus; taxiNumber?: string },
    BookingStatusUpdateResult
  >(getClientFunctions(), "updateBookingStatus");
  const result = await updateStatus({
    bookingId,
    status,
    ...(taxiNumber ? { taxiNumber } : {}),
  });

  return result.data;
}

export async function cancelBooking(
  bookingId: string,
  cancelToken: string,
  backend?: BookingReceipt["backend"],
): Promise<BookingCancelResult> {
  const cancelBookingRequest = httpsCallable<
    { bookingId: string; cancelToken: string },
    BookingCancelResult
  >(backend === "shared" ? getSharedFunctions() : getClientFunctions(), "cancelBooking");
  const result = await cancelBookingRequest({ bookingId, cancelToken });

  return result.data;
}

export function subscribeToBookingStatus(
  bookingId: string,
  onStatusChange: (status: BookingStatusSnapshot) => void,
  onError?: (error: Error) => void,
  backend?: BookingReceipt["backend"],
): Unsubscribe {
  const statusRef = doc(backend === "shared" ? getSharedDb() : getClientDb(), "bookingStatuses", bookingId);

  return onSnapshot(
    statusRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        return;
      }

      const data = snapshot.data();

      if (isBookingStatus(data.status)) {
        onStatusChange({
          bookingId,
          status: data.status,
          paymentStatus: isBookingPaymentStatus(data.paymentStatus)
            ? data.paymentStatus
            : undefined,
          updatedAt: data.updatedAt,
        });
      }
    },
    (error) => {
      onError?.(error);
    },
  );
}
