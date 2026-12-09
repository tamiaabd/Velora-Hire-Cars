"use client";

import { formatBookingFare } from "@/features/booking/domain/booking-fare";

import { CheckCircle2, MessageCircle, RotateCcw, ShieldCheck, XCircle } from "lucide-react";
import { trackContactConversion } from "@/lib/google-ads";
import { ButtonLink } from "@/design-system/primitives";
import { useState } from "react";
import { useBookingStatus } from "@/features/booking/hooks/use-booking-status";
import type { BookingReturnState } from "@/features/booking/hooks/use-booking-return";
import type { BookingPaymentStatus, BookingStatus } from "@/features/booking/types/booking";
import { useBookingStore } from "@/features/booking/store/booking-store";
import { businessInfo } from "@/features/company-content/business-info";
import { EditableCopy } from "@/features/company-content/components/editable-copy";
import { useCompanyContent } from "@/features/company-content/use-company-content";
import { Button } from "@/design-system/primitives/button";
import { Surface } from "@/design-system/primitives/surface";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/design-system/primitives/dialog";

const statusLabels: Record<BookingStatus, string> = {
  payment_pending: "Payment pending",
  pending: "Request received",
  accepted: "Accepted",
  rejected: "Rejected",
  completed: "Completed",
  cancelled: "Cancelled",
  tomorrow: "Scheduled for tomorrow",
  future: "Future booking",
};

const statusMessages: Record<BookingStatus, string> = {
  payment_pending: "Contact dispatch for help completing this earlier payment.",
  pending: "Your request has been sent to dispatch for confirmation.",
  accepted: "Dispatch has accepted this booking request.",
  rejected: "Dispatch could not accept this booking request.",
  completed: "This booking has been marked complete.",
  cancelled: "This booking has been cancelled.",
  tomorrow: "Dispatch has marked this booking for tomorrow.",
  future: "Dispatch has marked this as a future booking.",
};

const paymentLabels: Record<BookingPaymentStatus, string> = {
  checkout_created: "Checkout created",
  authorized: "Card authorized",
  expired: "Checkout expired",
  authorization_cancelled: "Authorization released",
  capturing: "Capturing payment",
  captured: "Payment captured",
  capture_failed: "Capture failed",
  payment_failed: "Payment failed",
  pay_to_driver: "Pay to driver",
};

function canCancel(status: BookingStatus, paymentStatus: BookingPaymentStatus, hasToken: boolean) {
  return (
    hasToken &&
    !["capturing", "captured"].includes(paymentStatus) &&
    ["payment_pending", "pending", "accepted", "tomorrow", "future"].includes(status)
  );
}

export function BookingStatusPanel({ returnState }: { returnState: BookingReturnState }) {
  const { content } = useCompanyContent();
  const { submittedBooking, statusError, cancelError, isCancelling, cancelSubmittedBooking } = useBookingStatus();
  const resetBooking = useBookingStore((state) => state.resetBooking);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!submittedBooking) return null;

  const cancellable = canCancel(
    submittedBooking.status,
    submittedBooking.paymentStatus,
    Boolean(submittedBooking.cancelToken),
  );
  const reference = submittedBooking.displayId ?? submittedBooking.bookingId;

  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-5xl px-4 py-12 outline-none sm:px-6 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="mt-3 font-[family-name:var(--ds-font-display)] text-4xl leading-tight text-[var(--ds-color-foreground)] sm:text-5xl">
          {submittedBooking.status === "pending" ? "Request received" : "Booking status"}
        </h1>

        {returnState.kind === "checkout-returned" && (
          <div role="status" className="mt-6 rounded-[var(--ds-radius-md)] border border-[var(--ds-color-success)]/35 bg-[var(--ds-color-success-soft)] p-4 text-sm leading-6 text-[var(--ds-color-foreground)]">
            You returned from secure Checkout. Payment status is confirmed here only after Stripe’s verified update is received.
          </div>
        )}
        {returnState.kind === "checkout-exited" && (
          <div role="status" className="mt-6 rounded-[var(--ds-radius-md)] border border-[var(--ds-color-warning)]/35 bg-[var(--ds-color-warning-soft)] p-4 text-sm leading-6 text-[var(--ds-color-foreground)]">
            You exited Checkout. Contact dispatch for help with payment, or cancel the request below.
          </div>
        )}

        <Surface variant="raised" padding="lg" className="mt-7">
          <div role="status" aria-live="polite" className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--ds-color-accent-soft)] text-[var(--ds-color-accent)]">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  {submittedBooking.status !== "pending" && <p className="text-sm font-semibold text-[var(--ds-color-accent)]">{statusLabels[submittedBooking.status]}</p>}
                  <h2 className="text-xl font-semibold text-[var(--ds-color-foreground)]">Reference {reference}</h2>
                </div>
              </div>
              <p className="mt-4 max-w-xl text-sm leading-6 text-[var(--ds-color-foreground-muted)]">
                {statusMessages[submittedBooking.status]}
              </p>
            </div>
          </div>

          <p className="mt-5 border-t border-[var(--ds-color-border)] pt-4 text-sm text-[var(--ds-color-foreground-muted)]">
            {submittedBooking.paymentMethod === "cabcharge" ? "Payment preference: Cabcharge" :
              submittedBooking.paymentMethod === "pay_card_to_driver" ? "Payment preference: Credit/debit card" :
              submittedBooking.paymentMethod === "online" ? paymentLabels[submittedBooking.paymentStatus] : "Payment preference: Pay to driver"}
          </p>
          {submittedBooking.backend === "shared" && submittedBooking.fareCents !== undefined && (
            <p className="mt-2 text-sm">
              Fare at time of request <strong className="ms-1 tabular-nums">{formatBookingFare(submittedBooking.fareCents)}</strong>
            </p>
          )}

          {statusError && <p className="mt-4 rounded-[var(--ds-radius-md)] bg-[var(--ds-color-warning-soft)] p-3 text-sm text-[var(--ds-color-foreground)]">Live status is temporarily unavailable: {statusError}</p>}
          {cancelError && <p className="mt-4 rounded-[var(--ds-radius-md)] bg-[var(--ds-color-danger-soft)] p-3 text-sm text-[var(--ds-color-danger)]">{cancelError}</p>}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <ButtonLink href={businessInfo.whatsappUrl} target="_blank" variant="outline" onClick={trackContactConversion}>
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
            </ButtonLink>
            {cancellable && (
              <Button type="button" variant="danger" onClick={() => setConfirmOpen(true)} loading={isCancelling}>
                <XCircle className="h-4 w-4" aria-hidden="true" /> Cancel booking
              </Button>
            )}
            <Button type="button" variant="quiet" onClick={resetBooking}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> New booking
            </Button>
          </div>
        </Surface>

        {submittedBooking.status === "completed" && (
          <Surface padding="lg" className="mt-6">
            <div className="flex items-center gap-2 text-[var(--ds-color-foreground)]">
              <ShieldCheck className="h-5 w-5 text-[var(--ds-color-accent)]" aria-hidden="true" />
              <h2 className="text-lg font-semibold">{content.pages.driverBehaviour.title}</h2>
            </div>
            <div className="mt-4 space-y-5 text-sm leading-6 text-[var(--ds-color-foreground-muted)]">
              {content.pages.driverBehaviour.sections.map((section) => (
                <section key={section.id}>
                  <h3 className="font-semibold text-[var(--ds-color-foreground)]">{section.heading}</h3>
                  <EditableCopy
                    body={section.body}
                    paragraphClassName="mt-1 text-sm leading-6 text-[var(--ds-color-foreground-muted)]"
                    listClassName="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--ds-color-foreground-muted)]"
                  />
                </section>
              ))}
            </div>
          </Surface>
        )}
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cancel this booking?</DialogTitle>
              <DialogDescription>
                This stops the active booking request.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="outline">Keep booking</Button></DialogClose>
              <Button
                type="button"
                variant="danger"
                loading={isCancelling}
                onClick={async () => {
                  const cancelled = await cancelSubmittedBooking();
                  if (cancelled) setConfirmOpen(false);
                }}
              >
                Cancel booking
              </Button>
            </DialogFooter>
          </DialogContent>
      </Dialog>
    </main>
  );
}
