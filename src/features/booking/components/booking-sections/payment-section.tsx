"use client";

import { Banknote, Check, CreditCard, Wallet } from "lucide-react";
import Link from "next/link";
import { trackTaxiFormStarted, trackTaxiFunnelStep } from "@/features/analytics/client";
import { BOOKING_PAYMENT_OPTIONS } from "@/features/booking/domain/booking-options";
import { isOnlinePaymentAvailable } from "@/features/booking/domain/booking-validation";
import { useBookingStore } from "@/features/booking/store/booking-store";
import { BookingSection } from "@/design-system/patterns/booking-section";
import { cn } from "@/lib/utils";

const paymentIcons = { online: CreditCard, pay_to_driver: Banknote, cabcharge: Wallet } as const;

export function PaymentSection({
  errorFor,
  onInteract,
}: {
  errorFor: (field: string) => string | undefined;
  onInteract: (field: string) => void;
}) {
  const paymentMethod = useBookingStore((state) => state.paymentMethod);
  const bookingType = useBookingStore((state) => state.bookingType);
  const scheduledAt = useBookingStore((state) => state.scheduledAt);
  const setPaymentMethod = useBookingStore((state) => state.setPaymentMethod);
  const onlineAvailable = isOnlinePaymentAvailable(bookingType, scheduledAt);
  const paymentError = errorFor("paymentMethod");

  function engage() {
    onInteract("paymentMethod");
    trackTaxiFunnelStep("review_payment");
  }

  return (
    <BookingSection
      id="payment"
      eyebrow="07"
      title="Payment"
      description="Choose how you want to handle the confirmed fare."
      status={errorFor("paymentMethod") ? "error" : "default"}
    >
      <p className="sr-only" aria-live="polite">
        {onlineAvailable
          ? "Online card authorization is available for this pickup time."
          : "Online card authorization is unavailable for this pickup time. Choose pay to driver or Cabcharge."}
      </p>
      <fieldset
        id="payment-method"
        tabIndex={-1}
        aria-invalid={Boolean(paymentError)}
        aria-describedby={paymentError ? "payment-method-error" : undefined}
      >
        <legend className="sr-only">Payment method</legend>
        <div className="grid gap-3">
          {BOOKING_PAYMENT_OPTIONS.map((option) => {
            const selected = paymentMethod === option.method;
            const unavailable = option.method === "online" && !onlineAvailable;
            const Icon = paymentIcons[option.method];
            return (
              <button
                key={option.method}
                type="button"
                aria-pressed={selected}
                aria-disabled={unavailable}
                onFocus={engage}
                onClick={() => {
                  engage();
                  if (unavailable) return;
                  trackTaxiFormStarted();
                  setPaymentMethod(option.method);
                }}
                className={cn(
                  "relative flex min-h-24 w-full items-start gap-4 rounded-[var(--ds-radius-lg)] border p-4 text-left transition-[background-color,border-color] duration-[var(--ds-motion-standard)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]",
                  selected
                    ? "border-[var(--ds-color-accent)] bg-[var(--ds-color-accent-soft)]"
                    : "border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] hover:bg-[var(--ds-color-surface-interactive)]",
                  unavailable && !selected && "cursor-not-allowed opacity-60",
                )}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--ds-color-canvas-subtle)] text-[var(--ds-color-accent)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 font-semibold text-[var(--ds-color-foreground)]">
                    {option.title}
                    {"preferred" in option && option.preferred && onlineAvailable && <span className="rounded-full bg-[var(--ds-color-accent)] px-2 py-0.5 text-[11px] text-[var(--ds-color-foreground-inverse)]">Preferred</span>}
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-[var(--ds-color-foreground-muted)]">
                    {unavailable
                      ? "Online authorization is available only for pickups within the next six days."
                      : option.detail}
                  </span>
                </span>
                {selected && <Check className="h-4 w-4 text-[var(--ds-color-accent)]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        {paymentError && (
          <p id="payment-method-error" className="mt-3 rounded-[var(--ds-radius-md)] bg-[var(--ds-color-warning-soft)] p-3 text-sm font-medium text-[var(--ds-color-foreground)]">
            {paymentError}
          </p>
        )}
      </fieldset>
      <p className="mt-4 text-sm leading-6 text-[var(--ds-color-foreground-muted)]">
        Read how authorization, driver payment and releases work in the{" "}
        <Link href="/payment-policy" className="font-semibold text-[var(--ds-color-accent)] underline underline-offset-4">payment policy</Link>.
      </p>
    </BookingSection>
  );
}
