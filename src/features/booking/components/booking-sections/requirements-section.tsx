"use client";

import { BriefcaseBusiness, UsersRound } from "lucide-react";
import { trackTaxiFormStarted } from "@/features/analytics/client";
import { LUGGAGE_OPTIONS, PASSENGER_OPTIONS } from "@/features/booking/domain/booking-options";
import { useBookingStore } from "@/features/booking/store/booking-store";
import { BookingSection } from "@/design-system/patterns/booking-section";
import { FieldDescription, InlineFieldError, NumberChoiceGrid } from "./shared";

export function RequirementsSection({
  errorFor,
  onInteract,
}: {
  errorFor: (field: string) => string | undefined;
  onInteract: (field: string) => void;
}) {
  const passengerCount = useBookingStore((state) => state.passengerCount);
  const luggage = useBookingStore((state) => state.luggage);
  const setPassengerCount = useBookingStore((state) => state.setPassengerCount);
  const setLuggage = useBookingStore((state) => state.setLuggage);
  const passengerError = errorFor("passengerCount");
  const luggageError = errorFor("luggage");

  function interacted(field: string) {
    onInteract(field);
    trackTaxiFormStarted();
  }

  return (
    <BookingSection
      id="requirements"
      eyebrow="03"
      title="Passengers and requirements"
      description="These details help dispatch arrange a suitable request."
      status={errorFor("passengerCount") || errorFor("luggage") ? "error" : "default"}
    >
      <div className="space-y-7">
        <fieldset
          id="passenger-count"
          tabIndex={-1}
          aria-invalid={Boolean(passengerError)}
          aria-describedby={passengerError ? "passenger-count-help passenger-count-error" : "passenger-count-help"}
        >
          <legend className="flex items-center gap-2 text-sm font-semibold text-[var(--ds-color-foreground)]">
            <UsersRound className="h-4 w-4 text-[var(--ds-color-accent)]" aria-hidden="true" />
            Passengers
          </legend>
          <FieldDescription id="passenger-count-help">Choose everyone travelling, including children.</FieldDescription>
          <div className="mt-3">
            <NumberChoiceGrid
              label="Passenger count"
              values={PASSENGER_OPTIONS}
              selected={passengerCount}
              onSelect={(value) => {
                interacted("passengerCount");
                setPassengerCount(value);
              }}
            />
          </div>
          <InlineFieldError id="passenger-count-error" message={passengerError} />
        </fieldset>

        <fieldset
          id="luggage-count"
          tabIndex={-1}
          aria-invalid={Boolean(luggageError)}
          aria-describedby={luggageError ? "luggage-count-help luggage-count-error" : "luggage-count-help"}
          className="border-t border-[var(--ds-color-border)] pt-6"
        >
          <legend className="flex items-center gap-2 text-sm font-semibold text-[var(--ds-color-foreground)]">
            <BriefcaseBusiness className="h-4 w-4 text-[var(--ds-color-accent)]" aria-hidden="true" />
            Luggage
          </legend>
          <FieldDescription id="luggage-count-help">Tell dispatch how many bags you plan to bring. This is not a vehicle-capacity guarantee.</FieldDescription>
          <div className="mt-3">
            <NumberChoiceGrid
              label="Luggage count"
              values={LUGGAGE_OPTIONS}
              selected={luggage}
              onSelect={(value) => {
                interacted("luggage");
                setLuggage(value);
              }}
            />
          </div>
          <InlineFieldError id="luggage-count-error" message={luggageError} />
        </fieldset>

      </div>
    </BookingSection>
  );
}
