"use client";

import { CalendarClock } from "lucide-react";
import { useMemo } from "react";
import { trackTaxiFormStarted } from "@/features/analytics/client";
import { toSydneyDateTimeLocalValue } from "@/features/booking/lib/fare-config";
import { useBookingStore } from "@/features/booking/store/booking-store";
import { BookingSection } from "@/design-system/patterns/booking-section";
import { Button } from "@/design-system/primitives/button";
import { Input } from "@/design-system/primitives/input";
import { FieldDescription, FieldLabel, InlineFieldError } from "./shared";

export function DateTimeSection({
  errorFor,
  onInteract,
}: {
  errorFor: (field: string) => string | undefined;
  onInteract: (field: string) => void;
}) {
  const bookingType = useBookingStore((state) => state.bookingType);
  const scheduledAt = useBookingStore((state) => state.scheduledAt);
  const setBookingType = useBookingStore((state) => state.setBookingType);
  const setScheduledAt = useBookingStore((state) => state.setScheduledAt);
  const { minScheduledAt, maxScheduledAt } = useMemo(() => {
    const now = new Date();
    return {
      minScheduledAt: toSydneyDateTimeLocalValue(now),
      maxScheduledAt: toSydneyDateTimeLocalValue(new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000)),
    };
  }, []);

  return (
    <BookingSection
      id="date-time"
      eyebrow="02"
      title="Date and time"
      description="Book the next available chauffeur or schedule up to 90 days ahead in Sydney time."
      status={errorFor("scheduledAt") ? "error" : "default"}
    >
      <fieldset>
        <legend className="sr-only">Pickup timing</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["now", "later"] as const).map((type) => (
            <Button
              key={type}
              type="button"
              variant={bookingType === type ? "primary" : "outline"}
              aria-pressed={bookingType === type}
              onClick={() => {
                onInteract("bookingType");
                trackTaxiFormStarted();
                setBookingType(type);
              }}
            >
              {type === "now" ? "Next available" : "Book for later"}
            </Button>
          ))}
        </div>
      </fieldset>

      {bookingType === "later" && (
        <div id="field-scheduled-at" className="mt-5">
          <FieldLabel htmlFor="scheduled-at">Pickup date and time</FieldLabel>
          <div className="relative mt-2">
            <CalendarClock className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[var(--ds-color-foreground-muted)]" aria-hidden="true" />
            <Input
              id="scheduled-at"
              type="datetime-local"
              value={scheduledAt}
              min={minScheduledAt}
              max={maxScheduledAt}
              step={60}
              invalid={Boolean(errorFor("scheduledAt"))}
              aria-describedby={errorFor("scheduledAt") ? "scheduled-at-error" : "scheduled-at-help"}
              className="pl-10"
              onBlur={() => onInteract("scheduledAt")}
              onChange={(event) => {
                onInteract("scheduledAt");
                trackTaxiFormStarted();
                setScheduledAt(event.target.value);
              }}
            />
          </div>
          <FieldDescription id="scheduled-at-help">Times are interpreted in Australia/Sydney.</FieldDescription>
          <InlineFieldError id="scheduled-at-error" message={errorFor("scheduledAt")} />
        </div>
      )}
    </BookingSection>
  );
}
