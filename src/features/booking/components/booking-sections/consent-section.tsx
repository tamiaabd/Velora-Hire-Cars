"use client";

import { ArrowRight, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { trackTaxiFormStarted, trackTaxiFunnelStep } from "@/features/analytics/client";
import { useBookingStore } from "@/features/booking/store/booking-store";
import { BookingSection } from "@/design-system/patterns/booking-section";
import { Button } from "@/design-system/primitives/button";
import { Checkbox } from "@/design-system/primitives/checkbox";
import { InlineFieldError } from "./shared";

export function ConsentSection({
  errorFor,
  isSubmitting,
  onInteract,
}: {
  errorFor: (field: string) => string | undefined;
  isSubmitting: boolean;
  onInteract: (field: string) => void;
}) {
  const legalAccepted = useBookingStore((state) => state.legalAccepted);
  const paymentMethod = useBookingStore((state) => state.paymentMethod);
  const setLegalAccepted = useBookingStore((state) => state.setLegalAccepted);
  const actionLabel = paymentMethod === "online" ? "Continue to secure payment" : "Send booking request";

  return (
    <BookingSection
      id="consent"
      eyebrow="08"
      title="Consent and confirmation"
      description="Review the itinerary and send the complete request to dispatch."
      status={errorFor("legalAccepted") ? "error" : "default"}
    >
      <div className="rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface-interactive)] p-4">
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-[var(--ds-color-foreground-muted)]">
          <Checkbox
            id="legal-accepted"
            checked={legalAccepted}
            onCheckedChange={(checked) => {
              onInteract("legalAccepted");
              trackTaxiFormStarted();
              setLegalAccepted(checked === true);
            }}
            aria-invalid={Boolean(errorFor("legalAccepted"))}
            aria-describedby={errorFor("legalAccepted") ? "legal-accepted-error" : undefined}
          />
          <span>
            I accept the <Link href="/privacy-policy#collection-statement" className="font-semibold text-[var(--ds-color-accent)] underline underline-offset-4">Collection Statement</Link>,{" "}
            <Link href="/privacy-policy" className="font-semibold text-[var(--ds-color-accent)] underline underline-offset-4">Privacy notice</Link>,{" "}
            <Link href="/fare-policy" className="font-semibold text-[var(--ds-color-accent)] underline underline-offset-4">Fare Pricing policy</Link>, and{" "}
            <Link href="/terms-and-conditions" className="font-semibold text-[var(--ds-color-accent)] underline underline-offset-4">Terms and Conditions</Link>.
          </span>
        </label>
        <InlineFieldError id="legal-accepted-error" message={errorFor("legalAccepted")} />
      </div>

      <div className="mt-5 rounded-[var(--ds-radius-lg)] bg-[var(--ds-color-surface-contrast)] p-5 text-[var(--ds-color-foreground-inverse)]">
        <div className="flex items-start gap-3">
          <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 opacity-80" aria-hidden="true" />
          <p className="text-sm leading-6 opacity-80">
            The server recalculates the route and confirms the fare. Sending a request does not guarantee dispatch acceptance.
          </p>
        </div>
        <Button
          type="submit"
          variant="secondary"
          size="lg"
          className="mt-5 w-full"
          loading={isSubmitting}
          loadingLabel="Preparing request"
          onFocus={() => trackTaxiFunnelStep("review_payment")}
        >
          {actionLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </BookingSection>
  );
}
