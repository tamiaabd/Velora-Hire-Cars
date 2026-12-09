import { Button } from "@/design-system/primitives/button";
import { formatBookingFare } from "@/features/booking/domain/booking-fare";
import type { FarePreviewState } from "@/features/booking/hooks/use-velora-fare-preview";

export function BookingFarePreview({ preview }: { preview: FarePreviewState }) {
  const fare = preview.status === "ready" ? preview.fare : null;
  const charges = fare ? [
    { label: "Route fare", cents: fare.fareBreakdown.calculatedFareCents },
    { label: "Minimum fare adjustment", cents: fare.fareBreakdown.minimumAdjustmentCents },
    { label: "Night surcharge", cents: fare.fareBreakdown.eveningSurchargeCents },
    { label: "Airport pickup toll", cents: fare.fareBreakdown.airportPickupTollCents },
  ].filter(({ cents }) => cents > 0) : [];

  return (
    <section aria-labelledby="booking-fare-title" className="rounded-[var(--ds-radius-lg)] border border-[var(--ds-color-border-strong)] bg-[var(--ds-color-surface)] p-4 sm:p-5">
      <h2 id="booking-fare-title" className="font-semibold">Estimated fare</h2>
      <div aria-live="polite" className="mt-2">
        {fare ? (
          <>
            <p className="font-[family-name:var(--ds-font-display)] text-3xl tabular-nums">{formatBookingFare(fare.fareCents)}</p>
            <p className="mt-1 text-sm text-[var(--ds-color-foreground-muted)]">
              {fare.routeDistanceKm.toFixed(1)} km{fare.routeDurationText && ` · ${fare.routeDurationText}`}
            </p>
          </>
        ) : (
          <p className="text-sm text-[var(--ds-color-foreground-muted)]">
            {preview.status === "loading" ? "Calculating your fare…" :
              preview.status === "unavailable" ? "We couldn’t calculate your fare. Check your route or try again." :
              "Enter your pickup, destination and timing to see an estimate."}
          </p>
        )}
      </div>
      {preview.status === "unavailable" && (
        <Button type="button" variant="outline" size="sm" className="mt-3" onClick={preview.retry}>Retry fare estimate</Button>
      )}
      {fare && (
        <>
          <dl className="mt-3 space-y-1 border-t border-[var(--ds-color-border)] pt-3 text-sm">
            {charges.map(({ label, cents }) => (
              <div key={label} className="flex justify-between gap-3">
                <dt className="text-[var(--ds-color-foreground-muted)]">{label}</dt>
                <dd className="tabular-nums">{formatBookingFare(cents)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-[var(--ds-color-foreground-muted)]">Dispatch will confirm your fare and vehicle availability.</p>
        </>
      )}
    </section>
  );
}
