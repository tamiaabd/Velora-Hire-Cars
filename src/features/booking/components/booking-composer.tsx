"use client";

import { AlertTriangle } from "lucide-react";
import { FormEvent, useCallback, useMemo, useRef, useState } from "react";
import { getAnalyticsSessionIdForBooking } from "@/features/analytics/client";
import { buildBookingPayload } from "@/features/booking/domain/booking-payload";
import {
  getBookingIssues,
  getBookingSectionCompletion,
  type BookingIssue,
} from "@/features/booking/domain/booking-validation";
import { createBookingCheckout } from "@/features/booking/lib/booking-service";
import { useBookingStore } from "@/features/booking/store/booking-store";
import type { RouteMetricsState } from "@/features/booking/hooks/use-route-metrics";
import { FormErrorSummary } from "@/design-system/patterns/form-error-summary";
import { BookingSectionNav } from "./booking-section-nav";
import { BookingItinerary } from "./booking-itinerary";
import { JourneySection } from "./booking-sections/journey-section";
import { DateTimeSection } from "./booking-sections/date-time-section";
import { RequirementsSection } from "./booking-sections/requirements-section";
import { VehicleFareSection } from "./booking-sections/vehicle-fare-section";
import { ContactSection } from "./booking-sections/contact-section";
import { InstructionsSection } from "./booking-sections/instructions-section";
import { PaymentSection } from "./booking-sections/payment-section";
import { ConsentSection } from "./booking-sections/consent-section";

function focusIssue(issue: Pick<BookingIssue, "targetId">) {
  const target = document.getElementById(issue.targetId);
  if (!target) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
  window.setTimeout(() => target.focus({ preventScroll: true }), reduced ? 0 : 220);
}

export function BookingComposer({ routeState }: { routeState: RouteMetricsState }) {
  const bookingState = useBookingStore();
  const [touched, setTouched] = useState<Set<string>>(() => new Set());
  const [attempted, setAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submissionLock = useRef(false);
  const issues = useMemo(
    () =>
      getBookingIssues(bookingState).map((issue) =>
        issue.field === "route" && routeState.routeError
          ? { ...issue, code: "journey.route.failed", message: routeState.routeError }
          : issue,
      ),
    [bookingState, routeState.routeError],
  );
  const completion = useMemo(() => getBookingSectionCompletion(bookingState), [bookingState]);

  const onInteract = useCallback((field: string) => {
    setTouched((current) => {
      if (current.has(field)) return current;
      const next = new Set(current);
      next.add(field);
      return next;
    });
  }, []);

  const visibleIssues = attempted
    ? issues
    : issues.filter((issue) => touched.has(issue.field));

  const errorFor = useCallback(
    (field: string) => visibleIssues.find((issue) => issue.field === field)?.message,
    [visibleIssues],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setAttempted(true);

    const current = useBookingStore.getState();
    const currentIssues = getBookingIssues(current).map((issue) =>
      issue.field === "route" && routeState.routeError
        ? { ...issue, code: "journey.route.failed", message: routeState.routeError }
        : issue,
    );
    if (currentIssues.length > 0) {
      window.requestAnimationFrame(() => focusIssue(currentIssues[0]));
      return;
    }

    if (submissionLock.current) return;
    submissionLock.current = true;
    setIsSubmitting(true);

    try {
      const payload = buildBookingPayload(current, {
        analyticsSessionId: getAnalyticsSessionIdForBooking(),
      });
      const result = await createBookingCheckout(payload);
      useBookingStore.getState().setSubmittedBooking(result);
      if (result.checkoutUrl) window.location.assign(result.checkoutUrl);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to send the booking request.");
    } finally {
      submissionLock.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <BookingSectionNav completion={completion} attempted={attempted} />

      {attempted && issues.length > 0 && (
        <div className="mt-6" aria-live="assertive">
          <FormErrorSummary
            title={`Check ${issues.length} ${issues.length === 1 ? "detail" : "details"}`}
            description="Your entries are preserved. Choose an item to return to that field."
            issues={issues}
            onIssueClick={(issue) => focusIssue(issue as BookingIssue)}
          />
        </div>
      )}

      {submitError && (
        <div role="alert" className="mt-6 flex gap-3 rounded-[var(--ds-radius-md)] border border-[var(--ds-color-danger)]/35 bg-[var(--ds-color-danger-soft)] p-4 text-sm text-[var(--ds-color-foreground)]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ds-color-danger)]" aria-hidden="true" />
          <div><strong>We couldn’t send the request.</strong><p className="mt-1 leading-6">{submitError}</p></div>
        </div>
      )}

      <form id="booking-form" noValidate onSubmit={handleSubmit} className="mt-6">
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.55fr)_minmax(20rem,.85fr)] xl:gap-9">
          <div className="min-w-0 space-y-6">
            <JourneySection
              errorFor={errorFor}
              isRouteCalculating={routeState.isCalculating}
              routeError={routeState.routeError}
              onInteract={onInteract}
            />
            <DateTimeSection errorFor={errorFor} onInteract={onInteract} />
            <RequirementsSection errorFor={errorFor} onInteract={onInteract} />
            <VehicleFareSection errorFor={errorFor} onInteract={onInteract} />
            <ContactSection errorFor={errorFor} onInteract={onInteract} />
            <InstructionsSection errorFor={errorFor} onInteract={onInteract} />
            <PaymentSection errorFor={errorFor} onInteract={onInteract} />
            <ConsentSection errorFor={errorFor} isSubmitting={isSubmitting} onInteract={onInteract} />
          </div>
          <BookingItinerary ready={issues.length === 0} routeState={routeState} />
        </div>
      </form>
    </>
  );
}
