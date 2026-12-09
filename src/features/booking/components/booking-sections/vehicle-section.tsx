"use client";

import { BookingSection } from "@/design-system/patterns/booking-section";
import {
  BOOKING_SHOWCASE_VEHICLES, BOOKING_VEHICLE_OPTIONS, getDisallowedVehicles,
  LUGGAGE_OPTIONS, PASSENGER_OPTIONS, PREMIUM_VEHICLE_NAME, WHEELCHAIR_VEHICLE_NAME,
} from "@/features/booking/domain/booking-options";
import { useBookingStore } from "@/features/booking/store/booking-store";
import type { LuggageCount, PassengerCount, PaymentMethod } from "@/features/booking/types/booking";
import { trackTaxiFormStarted } from "@/features/analytics/client";
import { FieldLabel, InlineFieldError } from "./shared";

export const paymentPreferenceLabels = {
  pay_to_driver: "Pay to driver",
  pay_card_to_driver: "Credit/debit card",
  cabcharge: "Cabcharge",
  online: "Pay to driver",
} as const;

const selectClass = "mt-1 min-h-11 w-full rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] px-3 text-sm";

export function VehicleSection({ errorFor, onInteract, showModelPreference }: {
  errorFor: (field: string) => string | undefined;
  onInteract: (field: string) => void;
  showModelPreference: boolean;
}) {
  const booking = useBookingStore();
  const disallowed = getDisallowedVehicles(booking.passengerCount);
  const options = BOOKING_VEHICLE_OPTIONS.filter((option) =>
    !disallowed.includes(option.name) &&
    (option.name !== WHEELCHAIR_VEHICLE_NAME || booking.vehicle === WHEELCHAIR_VEHICLE_NAME),
  );
  const models = BOOKING_SHOWCASE_VEHICLES.filter((model) => model.className === booking.vehicle);

  function change(field: string) {
    onInteract(field);
    trackTaxiFormStarted();
  }

  return (
    <BookingSection compact id="vehicle" title="Vehicle & payment">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel htmlFor="passenger-count">Passengers</FieldLabel>
          <select id="passenger-count" className={selectClass} value={booking.passengerCount}
            onChange={(event) => {
              change("passengerCount");
              booking.setPassengerCount(Number(event.target.value) as PassengerCount);
            }}>
            {PASSENGER_OPTIONS.map((count) => <option key={count}>{count}</option>)}
          </select>
          <InlineFieldError message={errorFor("passengerCount")} id="passenger-count-error" />
        </div>
        <div>
          <FieldLabel htmlFor="luggage-count">Luggage</FieldLabel>
          <select id="luggage-count" className={selectClass} value={booking.luggage} onChange={(event) => {
            change("luggage");
            booking.setLuggage(Number(event.target.value) as LuggageCount);
          }}>
            {LUGGAGE_OPTIONS.map((count) => <option key={count}>{count}</option>)}
          </select>
          <InlineFieldError message={errorFor("luggage")} id="luggage-count-error" />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <FieldLabel htmlFor="booking-vehicle">Vehicle</FieldLabel>
          <select id="booking-vehicle" className={selectClass} value={booking.vehicle}
            aria-invalid={Boolean(errorFor("vehicle"))}
            aria-describedby={errorFor("vehicle") ? "booking-vehicle-error" : undefined}
            onChange={(event) => {
              change("vehicle");
              booking.setVehicle(event.target.value);
            }}>
            {options.map((option) => <option key={option.name} value={option.name}>{option.label}</option>)}
          </select>
          <InlineFieldError message={errorFor("vehicle")} id="booking-vehicle-error" />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <FieldLabel htmlFor="payment-method">Payment preference</FieldLabel>
          <select id="payment-method" className={selectClass}
            value={booking.paymentMethod === "online" ? "pay_to_driver" : booking.paymentMethod}
            aria-describedby="payment-method-help"
            onChange={(event) => {
              change("paymentMethod");
              booking.setPaymentMethod(event.target.value as PaymentMethod);
            }}>
            <option value="pay_to_driver">{paymentPreferenceLabels.pay_to_driver}</option>
            <option value="pay_card_to_driver">{paymentPreferenceLabels.pay_card_to_driver}</option>
            {booking.vehicle === PREMIUM_VEHICLE_NAME && <option value="cabcharge">{paymentPreferenceLabels.cabcharge}</option>}
          </select>
          <p id="payment-method-help" className="mt-1 text-xs text-[var(--ds-color-foreground-muted)]">Dispatch will arrange payment.</p>
        </div>
        {(showModelPreference || booking.vehiclePreference) && models.length > 0 && (
          <div className="col-span-2">
            <FieldLabel htmlFor="vehicle-model">Preferred model (optional)</FieldLabel>
            <select id="vehicle-model" className={selectClass} value={booking.vehiclePreference ?? ""}
              onChange={(event) => {
                change("vehicle");
                booking.setVehicle(booking.vehicle, event.target.value || null);
              }}>
              <option value="">Any model in this class</option>
              {models.map((model) => <option key={model.name}>{model.name}</option>)}
            </select>
          </div>
        )}
      </div>
    </BookingSection>
  );
}
