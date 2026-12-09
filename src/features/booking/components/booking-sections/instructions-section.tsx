"use client";

import { MessageSquareText } from "lucide-react";
import { trackTaxiFormStarted, trackTaxiFunnelStep } from "@/features/analytics/client";
import { composeBookingNotes } from "@/features/booking/domain/booking-payload";
import { MAX_BOOKING_NOTES_LENGTH } from "@/features/booking/domain/booking-options";
import { useBookingStore } from "@/features/booking/store/booking-store";
import { BookingSection } from "@/design-system/patterns/booking-section";
import { Textarea } from "@/design-system/primitives/textarea";
import { FieldDescription, FieldLabel, InlineFieldError } from "./shared";

export function InstructionsSection({
  errorFor,
  onInteract,
}: {
  errorFor: (field: string) => string | undefined;
  onInteract: (field: string) => void;
}) {
  const notes = useBookingStore((state) => state.notes);
  const airportMode = useBookingStore((state) => state.airportMode);
  const airportDirection = useBookingStore((state) => state.airportDirection);
  const airportTerminalId = useBookingStore((state) => state.airportTerminalId);
  const flightNumber = useBookingStore((state) => state.flightNumber);
  const vehiclePreference = useBookingStore((state) => state.vehiclePreference);
  const setNotes = useBookingStore((state) => state.setNotes);
  const combinedLength = composeBookingNotes({ airportMode, airportDirection, airportTerminalId, flightNumber, vehiclePreference, notes }).length;

  function engage() {
    onInteract("notes");
    trackTaxiFunnelStep("driver_instructions");
  }

  return (
    <BookingSection
      id="instructions"
      compact
      title="Driver instructions"
      status={errorFor("notes") ? "error" : "default"}
    >
      <div id="field-driver-notes">
        <FieldLabel htmlFor="driver-notes">Notes <span className="font-normal text-[var(--ds-color-foreground-muted)]">(optional)</span></FieldLabel>
        <div className="relative mt-2">
          <Textarea
            id="driver-notes"
            value={notes}
            maxLength={MAX_BOOKING_NOTES_LENGTH}
            rows={2}
            invalid={Boolean(errorFor("notes"))}
            aria-describedby={errorFor("notes") ? "driver-notes-error" : "driver-notes-help"}
            onFocus={engage}
            onBlur={engage}
            onChange={(event) => {
              engage();
              trackTaxiFormStarted();
              setNotes(event.target.value);
            }}
            placeholder="Pickup landmark, gate, or other useful instructions"
          />
          <MessageSquareText className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 text-[var(--ds-color-foreground-subtle)]" aria-hidden="true" />
        </div>
        <FieldDescription id="driver-notes-help">
          {Math.max(0, MAX_BOOKING_NOTES_LENGTH - combinedLength)} characters available. Active flight details count toward the limit.
        </FieldDescription>
        <InlineFieldError id="driver-notes-error" message={errorFor("notes")} />
      </div>
    </BookingSection>
  );
}
