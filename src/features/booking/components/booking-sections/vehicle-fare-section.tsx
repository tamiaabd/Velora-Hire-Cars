"use client";

import { ArrowRight, Check, Luggage, ShieldCheck, Users } from "lucide-react";
import { trackTaxiFormStarted } from "@/features/analytics/client";
import {
  BOOKING_VEHICLE_OPTIONS,
  getDisallowedVehicles,
} from "@/features/booking/domain/booking-options";
import { calculateFareBreakdown } from "@/features/booking/store/booking-store";
import { useBookingStore } from "@/features/booking/store/booking-store";
import { BookingSection } from "@/design-system/patterns/booking-section";
import { Switch } from "@/design-system/primitives/switch";
import { cn } from "@/lib/utils";
import { FieldDescription } from "./shared";
import { useShallow } from "zustand/react/shallow";

function money(cents: number) {
  return new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" }).format(cents / 100);
}

export function VehicleFareSection({
  errorFor,
  onInteract,
}: {
  errorFor: (field: string) => string | undefined;
  onInteract: (field: string) => void;
}) {
  const state = useBookingStore(
    useShallow((booking) => ({
      pickup: booking.pickup,
      destination: booking.destination,
      fixedPrice: booking.fixedPrice,
      fare: booking.fare,
      routeDistanceKm: booking.routeDistanceKm,
      routeDurationText: booking.routeDurationText,
      vehicle: booking.vehicle,
      passengerCount: booking.passengerCount,
      luggage: booking.luggage,
      babySeat: booking.babySeat,
      fareConfig: booking.fareConfig,
      bookingType: booking.bookingType,
      scheduledAt: booking.scheduledAt,
      airportTerminalId: booking.airportTerminalId,
      setVehicle: booking.setVehicle,
      setFixedPrice: booking.setFixedPrice,
    })),
  );
  const disallowed = getDisallowedVehicles(state.passengerCount);
  const breakdown = calculateFareBreakdown(state);
  const vehicleError = errorFor("vehicle");

  return (
    <BookingSection
      id="vehicle-fare"
      eyebrow="04"
      title="Vehicle and fare"
      description="Choose your vehicle class. The displayed amount is an estimate until our team confirms it."
      status={errorFor("vehicle") || errorFor("route") ? "error" : "default"}
    >
      <fieldset
        id="booking-vehicle"
        tabIndex={-1}
        aria-invalid={Boolean(vehicleError)}
        aria-describedby={vehicleError ? "booking-vehicle-error" : undefined}
      >
        <legend className="sr-only">Vehicle request</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {BOOKING_VEHICLE_OPTIONS.map((option) => {
            const disabled = disallowed.includes(option.name);
            const selected = !disabled && state.vehicle === option.name;
            return (
              <button
                key={option.name}
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                onClick={() => {
                  onInteract("vehicle");
                  trackTaxiFormStarted();
                  state.setVehicle(option.name);
                }}
                className={cn(
                  "group relative flex flex-col overflow-hidden rounded-[var(--ds-radius-lg)] border text-left transition-[background-color,border-color] duration-[var(--ds-motion-standard)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]",
                  selected
                    ? "border-[var(--ds-color-accent)] bg-[var(--ds-color-accent-soft)]"
                    : "border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] hover:border-[var(--ds-color-border-strong)] hover:bg-[var(--ds-color-surface-interactive)]",
                  disabled && "cursor-not-allowed opacity-55 hover:border-[var(--ds-color-border)] hover:bg-[var(--ds-color-surface)]",
                )}
              >
                <span className="relative block aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={option.image}
                    alt={option.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className={cn(
                      "h-full w-full object-cover transition-transform duration-300",
                      disabled ? "grayscale" : "group-hover:scale-[1.03]",
                    )}
                  />
                  {selected && (
                    <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--ds-color-accent)] text-[var(--ds-color-foreground-inverse)]">
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </span>
                <span className="flex flex-1 flex-col p-4">
                  <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[var(--ds-color-accent-hover)]">
                    {option.model}
                  </span>
                  <span className="mt-1 block font-semibold text-[var(--ds-color-foreground)]">{option.label}</span>
                  <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--ds-color-foreground-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" /> Up to {option.maxPassengers} passengers
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Luggage className="h-3.5 w-3.5" aria-hidden="true" /> {option.maxLuggage} bags
                    </span>
                  </span>
                  <span className="mt-2 block text-sm leading-5 text-[var(--ds-color-foreground-muted)]">
                    {disabled
                      ? `Unavailable for ${state.passengerCount} passengers.`
                      : option.detail}
                  </span>
                  {option.requiresDispatchConfirmation && !disabled && (
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ds-color-accent-hover)]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Dispatch confirmation
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
        {vehicleError && <p id="booking-vehicle-error" className="mt-3 text-sm text-[var(--ds-color-danger)]">{vehicleError}</p>}
      </fieldset>

      <div className="mt-6 flex items-start justify-between gap-4 rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface-interactive)] p-4">
        <div>
          <p className="font-semibold text-[var(--ds-color-foreground)]">Fixed fare request</p>
          <FieldDescription>Fare applies to the selected route and options. Trip changes may require a new fare.</FieldDescription>
        </div>
        <Switch
          checked={state.fixedPrice}
          onCheckedChange={(checked) => {
            onInteract("fixedPrice");
            trackTaxiFormStarted();
            state.setFixedPrice(checked);
          }}
          aria-label="Request a fixed fare"
        />
      </div>

      <div aria-live="polite" className="mt-6 overflow-hidden rounded-[var(--ds-radius-lg)] border border-[var(--ds-color-border-strong)] bg-[var(--ds-color-surface-contrast)] p-5 text-[var(--ds-color-foreground-inverse)]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] opacity-70">Estimated fare</p>
            <p className="mt-2 font-[family-name:var(--ds-font-display)] text-4xl tabular-nums">
              {state.fare > 0 ? money(Math.round(state.fare * 100)) : "—"}
            </p>
          </div>
          <p className="max-w-xs text-sm leading-6 opacity-75">
            {state.routeDistanceKm
              ? `${state.routeDistanceKm.toFixed(1)} km${state.routeDurationText ? ` · ${state.routeDurationText}` : ""}`
              : "Add a valid route to calculate an estimate."}
          </p>
        </div>
        {breakdown && (
          <dl className="mt-5 grid gap-2 border-t border-current/20 pt-4 text-sm sm:grid-cols-2">
            <div className="flex justify-between gap-3"><dt className="opacity-70">Route calculation</dt><dd className="tabular-nums">{money(breakdown.calculatedFareCents)}</dd></div>
            {breakdown.minimumAdjustmentCents > 0 && <div className="flex justify-between gap-3"><dt className="opacity-70">Minimum adjustment</dt><dd className="tabular-nums">+{money(breakdown.minimumAdjustmentCents)}</dd></div>}
            {breakdown.eveningSurchargeCents > 0 && <div className="flex justify-between gap-3"><dt className="opacity-70">Night increase</dt><dd className="tabular-nums">+{money(breakdown.eveningSurchargeCents)}</dd></div>}
            {breakdown.airportPickupTollCents > 0 && <div className="flex justify-between gap-3"><dt className="opacity-70">Airport pickup toll</dt><dd className="tabular-nums">+{money(breakdown.airportPickupTollCents)}</dd></div>}
          </dl>
        )}
      </div>

      <a
        href="#consent"
        className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--ds-color-accent)] underline underline-offset-4 hover:no-underline md:hidden"
      >
        Review booking
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </BookingSection>
  );
}
