"use client";

import { useCallback, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button, Checkbox } from "@/design-system/primitives";
import { FormErrorSummary } from "@/design-system/patterns/form-error-summary";
import { trackTaxiFunnelStep } from "@/features/analytics/client";
import { buildVeloraBookingRequest } from "@/features/booking/domain/booking-payload";
import { getBookingIssues, type BookingIssue } from "@/features/booking/domain/booking-validation";
import { useVeloraFarePreview } from "@/features/booking/hooks/use-velora-fare-preview";
import { submitVeloraBooking } from "@/features/booking/lib/booking-service";
import { useBookingStore } from "@/features/booking/store/booking-store";
import { BookingItinerary } from "./booking-itinerary";
import { BookingFarePreview } from "./booking-fare-preview";
import { JourneySection } from "./booking-sections/journey-section";
import { DateTimeSection } from "./booking-sections/date-time-section";
import { VehicleSection } from "./booking-sections/vehicle-section";
import { ContactSection } from "./booking-sections/contact-section";
import { InstructionsSection } from "./booking-sections/instructions-section";

const retryKey = "velora-booking-attempt";

async function getRetryId(details: string) {
  const id = crypto.randomUUID();
  try {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(details));
    const fingerprint = Array.from(new Uint8Array(digest), (value) => value.toString(16).padStart(2, "0")).join("");
    const saved = JSON.parse(sessionStorage.getItem(retryKey) ?? "null");
    if (saved?.fingerprint === fingerprint && typeof saved.id === "string") return saved.id as string;
    sessionStorage.setItem(retryKey, JSON.stringify({ fingerprint, id }));
  } catch {
    // The current form still keeps its request ID when browser storage is blocked.
  }
  return id;
}

function focusField(id: string) {
  window.requestAnimationFrame(() => document.getElementById(id)?.focus());
}

export function BookingComposer() {
  const booking = useBookingStore();
  const farePreview = useVeloraFarePreview(booking);
  const [attempted, setAttempted] = useState(false);
  const [extrasOpen, setExtrasOpen] = useState(() =>
    Boolean(booking.stops.length || booking.babySeat || booking.notes),
  );
  const [reviewing, setReviewing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [touched, setTouched] = useState<Set<string>>(() => new Set());
  const submissionLock = useRef(false);
  const requestAttempt = useRef<{ details: string; id: string } | null>(null);
  const issues = getBookingIssues(booking, { requireClientRoute: false });
  const detailIssues = issues.filter((issue) => issue.field !== "legalAccepted");
  const onInteract = useCallback((field: string) => {
    setTouched((current) => current.has(field) ? current : new Set(current).add(field));
  }, []);
  const errorFor = (field: string) =>
    (attempted || touched.has(field)) ? issues.find((issue) => issue.field === field)?.message : undefined;

  function showIssue(issue: Pick<BookingIssue, "field" | "targetId">) {
    if (issue.field === "notes" || issue.field.startsWith("stop-")) setExtrasOpen(true);
    focusField(issue.targetId);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionLock.current || (reviewing && farePreview.status === "loading")) return;
    setSubmitError("");

    if (!reviewing) {
      setAttempted(true);
      if (detailIssues.length) {
        showIssue(detailIssues[0]);
        return;
      }
      setAttempted(false);
      setReviewing(true);
      trackTaxiFunnelStep("review_payment");
      focusField("booking-review-title");
      return;
    }

    const current = useBookingStore.getState();
    const currentIssues = getBookingIssues(current, { requireClientRoute: false });
    if (currentIssues.length) {
      if (currentIssues[0].field !== "legalAccepted") setReviewing(false);
      setAttempted(true);
      showIssue(currentIssues[0]);
      return;
    }

    submissionLock.current = true;
    setIsSubmitting(true);
    try {
      const payload = buildVeloraBookingRequest(current, "");
      const details = JSON.stringify(payload);
      if (requestAttempt.current?.details !== details) {
        requestAttempt.current = { details, id: await getRetryId(details) };
      }
      const result = await submitVeloraBooking({ ...payload, requestId: requestAttempt.current.id });
      current.setSubmittedBooking(result);
      try { sessionStorage.removeItem(retryKey); } catch { /* Storage is optional. */ }
      focusField("main-content");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Please try sending the request again.");
    } finally {
      submissionLock.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <form id="booking-form" noValidate onSubmit={handleSubmit} className="space-y-3">
      {!reviewing && attempted && detailIssues.length > 0 && (
        <FormErrorSummary title="Check your booking details" description="Select an item to return to that field."
          issues={detailIssues} onIssueClick={(issue) => {
            const match = detailIssues.find((item) => item.targetId === issue.targetId);
            if (match) showIssue(match);
          }} />
      )}
      {reviewing ? (
        <>
          <BookingItinerary />
          <BookingFarePreview preview={farePreview} />
          <div className="rounded-[var(--ds-radius-lg)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] p-4">
            <label className="flex items-start gap-3 text-sm leading-6">
              <Checkbox id="legal-accepted" checked={booking.legalAccepted}
                onCheckedChange={(checked) => booking.setLegalAccepted(checked === true)}
                aria-invalid={Boolean(errorFor("legalAccepted"))}
                aria-describedby={errorFor("legalAccepted") ? "legal-accepted-error" : undefined} />
              <span>
                I accept the <Link className="underline" href="/privacy-policy#collection-statement">collection statement</Link>,{" "}
                <Link className="underline" href="/privacy-policy">privacy notice</Link>,{" "}
                <Link className="underline" href="/fare-policy">fare policy</Link>, and{" "}
                <Link className="underline" href="/terms-and-conditions">terms and conditions</Link>.
              </span>
            </label>
            {errorFor("legalAccepted") && <p id="legal-accepted-error" className="mt-2 text-sm text-[var(--ds-color-danger)]">{errorFor("legalAccepted")}</p>}
          </div>
          {submitError && <p role="alert" className="rounded-md bg-[var(--ds-color-danger-soft)] p-3 text-sm text-[var(--ds-color-danger)]">{submitError}</p>}
          <div className="grid gap-2 sm:grid-cols-2">
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => {
              setReviewing(false);
              focusField("pickup-location");
            }}>Edit details</Button>
            <Button type="submit" disabled={farePreview.status === "loading"} loading={isSubmitting} loadingLabel="Sending request">Send booking request</Button>
          </div>
        </>
      ) : (
        <>
          <JourneySection errorFor={errorFor} onInteract={onInteract} extrasOpen={extrasOpen}
            onExtrasToggle={() => setExtrasOpen((open) => !open)}>
            <label className="flex min-h-11 items-center gap-3 text-sm">
              <Checkbox checked={booking.babySeat} onCheckedChange={(checked) => booking.setBabySeat(checked === true)} />
              Child seat
            </label>
            <InstructionsSection errorFor={errorFor} onInteract={onInteract} />
          </JourneySection>
          <DateTimeSection errorFor={errorFor} onInteract={onInteract} />
          <VehicleSection errorFor={errorFor} onInteract={onInteract} showModelPreference={extrasOpen} />
          <BookingFarePreview preview={farePreview} />
          <ContactSection errorFor={errorFor} onInteract={onInteract} />
          <Button type="submit" className="w-full">Review request</Button>
        </>
      )}
    </form>
  );
}
