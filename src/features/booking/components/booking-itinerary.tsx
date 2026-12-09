"use client";

import { useBookingStore } from "@/features/booking/store/booking-store";
import { getVehicleOption } from "@/features/booking/domain/booking-options";
import { composeBookingNotes } from "@/features/booking/domain/booking-payload";
import { paymentPreferenceLabels } from "./booking-sections/vehicle-section";

export function BookingItinerary() {
  const booking = useBookingStore();
  const notes = composeBookingNotes(booking);
  const rows = [
    ["Pickup", booking.pickup?.address],
    ...booking.stops.map((stop, index) => [`Stop ${index + 1}`, stop.location?.address]),
    ["Destination", booking.destination?.address],
    ["Pickup time", booking.bookingType === "now" ? "Next available" : `${booking.scheduledAt.replace("T", " at ")} Sydney time`],
    ["Passengers and luggage", `${booking.passengerCount} travelling, ${booking.luggage} luggage items`],
    ["Vehicle", getVehicleOption(booking.vehicle)?.label],
    ["Child seat", booking.babySeat ? "Requested" : null],
    ["Full vehicle", booking.bookFullVehicle ? "Requested" : null],
    ["Passenger name", booking.contact.name],
    ["Contact number", booking.contact.phoneE164 ?? booking.contact.phone],
    ["Email", booking.contact.email],
    ["Payment preference", paymentPreferenceLabels[booking.paymentMethod]],
    ["Trip options", notes],
  ];
  return (
    <section aria-labelledby="booking-review-title" className="rounded-[var(--ds-radius-lg)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] p-4 sm:p-5">
      <h2 id="booking-review-title" tabIndex={-1} className="mb-3 text-lg font-semibold">Review request</h2>
      <dl className="divide-y divide-[var(--ds-color-border)]">
        {rows.map(([label, value]) => value && (
          <div key={label} className="grid gap-1 py-2 text-sm sm:grid-cols-[10rem_1fr]">
            <dt className="text-[var(--ds-color-foreground-muted)]">{label}</dt>
            <dd className="whitespace-pre-line break-words font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
