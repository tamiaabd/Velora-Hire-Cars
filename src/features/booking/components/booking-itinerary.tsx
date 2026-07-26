"use client";

import { AlertTriangle, ArrowDown, CalendarClock, CheckCircle2, LoaderCircle, Luggage, MapPin, UsersRound } from "lucide-react";
import { getPassengerSummary, getVehicleOption } from "@/features/booking/domain/booking-options";
import { isOnlinePaymentAvailable, type BookingSectionId } from "@/features/booking/domain/booking-validation";
import type { RouteMetricsState } from "@/features/booking/hooks/use-route-metrics";
import type { Location } from "@/features/booking/types/booking";
import { useBookingStore } from "@/features/booking/store/booking-store";
import { Surface } from "@/design-system/primitives/surface";
import { Button } from "@/design-system/primitives/button";
import { useShallow } from "zustand/react/shallow";

const paymentLabels = {
  online: "Online authorization",
  pay_to_driver: "Pay to driver",
  cabcharge: "Cabcharge",
} as const;

function goTo(section: BookingSectionId) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(section)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

function isManualLocation(location: Location | null | undefined): boolean {
  return Boolean(location && location.source === "manual");
}

export function BookingItinerary({
  ready,
  routeState,
}: {
  ready: boolean;
  routeState: RouteMetricsState;
}) {
  const state = useBookingStore(
    useShallow((booking) => ({
      pickup: booking.pickup,
      destination: booking.destination,
      stops: booking.stops,
      bookingType: booking.bookingType,
      scheduledAt: booking.scheduledAt,
      passengerCount: booking.passengerCount,
      luggage: booking.luggage,
      babySeat: booking.babySeat,
      bookFullVehicle: booking.bookFullVehicle,
      vehicle: booking.vehicle,
      fare: booking.fare,
      routeDistanceKm: booking.routeDistanceKm,
      routeDurationText: booking.routeDurationText,
      paymentMethod: booking.paymentMethod,
    })),
  );
  const vehicle = getVehicleOption(state.vehicle);
  const manualLocation =
    isManualLocation(state.pickup) ||
    state.stops.some((stop) => isManualLocation(stop.location)) ||
    isManualLocation(state.destination);
  const onlineUnavailable =
    state.paymentMethod === "online" && !isOnlinePaymentAvailable(state.bookingType, state.scheduledAt);

  const hasRoute = Boolean(state.routeDistanceKm);

  // Surface the plan's seven itinerary states in the panel itself, not only inline.
  const estimateNote = routeState.routeError
    ? "Route unavailable — check the address or call us to confirm your fare."
    : routeState.isCalculating
      ? "Calculating route…"
      : manualLocation && !hasRoute
        ? "Verifying the manually entered address before calculating."
        : hasRoute
          ? null
          : "Add a pickup and destination to estimate the fare.";

  return (
    <aside aria-label="Trip itinerary" className="lg:sticky lg:top-24 lg:self-start">
      <Surface variant="contrast" padding="lg" className="overflow-hidden">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-60">Journey itinerary</p>
            <h2 className="mt-2 font-[family-name:var(--ds-font-display)] text-2xl leading-tight">Your request at a glance</h2>
          </div>
          {ready && <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--ds-color-success)]" aria-label="Ready to submit" />}
        </div>

        <dl className="relative mt-7 space-y-3">
          <div className="absolute bottom-6 left-[0.7rem] top-6 w-px bg-current opacity-20" aria-hidden="true" />
          <ItineraryLocation label="Pickup" value={state.pickup?.address ?? "Add pickup"} />
          {state.stops.map((stop, index) => (
            <ItineraryLocation key={stop.key} label={`Stop ${index + 1}`} value={stop.location?.address ?? "Incomplete stop"} muted />
          ))}
          <ItineraryLocation label="Destination" value={state.destination?.address ?? "Add destination"} />
        </dl>

        <dl className="mt-7 grid gap-3 border-y border-current/15 py-5 text-sm">
          <SummaryRow icon={<CalendarClock />} label="Pickup" value={state.bookingType === "now" ? "Next available" : state.scheduledAt || "Choose date and time"} />
          <SummaryRow icon={<UsersRound />} label="Travellers" value={getPassengerSummary(state.passengerCount, state.luggage, state.babySeat)} />
          <SummaryRow icon={<Luggage />} label="Request" value={`${vehicle?.label ?? state.vehicle}${state.bookFullVehicle ? " · full vehicle" : ""}`} />
          <SummaryRow
            icon={<ArrowDown />}
            label="Payment"
            value={paymentLabels[state.paymentMethod]}
            note={onlineUnavailable ? "Online authorization is unavailable for this pickup time." : undefined}
          />
        </dl>

        <div className="mt-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] opacity-60">Estimate</p>
            <p aria-live="polite" className="mt-1 font-[family-name:var(--ds-font-display)] text-4xl tabular-nums">
              {state.fare > 0 ? `$${state.fare.toFixed(2)}` : "—"}
            </p>
          </div>
          <p className="max-w-[11rem] text-right text-xs leading-5 opacity-65">
            {hasRoute
              ? `${state.routeDistanceKm?.toFixed(1)} km${state.routeDurationText ? ` · ${state.routeDurationText}` : ""}`
              : "Confirmed server-side after submission"}
          </p>
        </div>

        {estimateNote && (
          <p
            role="status"
            className={`mt-4 flex items-start gap-2 rounded-[var(--ds-radius-md)] px-3 py-2 text-xs leading-5 ${
              routeState.routeError
                ? "bg-[var(--ds-color-danger-soft)] text-[var(--ds-color-danger)]"
                : routeState.isCalculating
                  ? "text-[var(--ds-color-foreground-muted)]"
                  : "bg-[var(--ds-color-warning-soft)] text-[var(--ds-color-foreground)]"
            }`}
          >
            {routeState.isCalculating ? (
              <LoaderCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
            ) : (
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{estimateNote}</span>
          </p>
        )}

        <Button type="button" variant="secondary" className="mt-6 w-full" onClick={() => goTo("consent")}>
          Review booking
        </Button>
      </Surface>
    </aside>
  );
}

function ItineraryLocation({ label, value, muted = false }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="relative flex gap-3">
      <span className="z-10 mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current/25 bg-[var(--ds-color-surface-contrast)]">
        <MapPin className="h-3 w-3" aria-hidden="true" />
      </span>
      <div className={muted ? "opacity-70" : ""}>
        <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] opacity-60">{label}</dt>
        <dd className="mt-1 text-sm leading-5">{value}</dd>
      </div>
    </div>
  );
}

function SummaryRow({
  icon,
  label,
  value,
  note,
}: {
  icon: React.ReactElement<{ className?: string }>;
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 [&>svg]:h-4 [&>svg]:w-4" aria-hidden="true">{icon}</span>
      <div className="min-w-0">
        <dt className="text-xs font-semibold uppercase tracking-[0.1em] opacity-55">{label}</dt>
        <dd className="mt-0.5 break-words leading-5">{value}</dd>
        {note && <dd className="mt-1 text-xs leading-5 text-[var(--ds-color-warning)]">{note}</dd>}
      </div>
    </div>
  );
}
