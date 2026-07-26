"use client";

import { ShieldAlert, X } from "lucide-react";
import { FareConfigSync } from "@/features/booking/components/fare-config-sync";
import { BookingComposer } from "@/features/booking/components/booking-composer";
import { BookingStatusPanel } from "@/features/booking/components/booking-status-panel";
import { useBookingPreset } from "@/features/booking/hooks/use-booking-preset";
import { useBookingReturn } from "@/features/booking/hooks/use-booking-return";
import { useRouteMetrics } from "@/features/booking/hooks/use-route-metrics";
import { useBookingStore } from "@/features/booking/store/booking-store";
import { defaultBookingPageContent } from "@/features/company-content/defaults/booking-page";
import { Button } from "@/design-system/primitives/button";
import { ButtonLink } from "@/design-system/primitives/link";
import { Surface } from "@/design-system/primitives/surface";

function BookingRecoveryUnavailable({ bookingId }: { bookingId: string }) {
  return (
    <main id="main-content" className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ds-color-accent)]">
        Booking recovery
      </p>
      <h1 className="mt-3 font-[family-name:var(--ds-font-display)] text-4xl leading-tight text-[var(--ds-color-foreground)] sm:text-5xl">
        We could not recover this booking on this device
      </h1>
      <Surface variant="raised" padding="lg" className="mt-7">
        <div role="status" className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--ds-color-warning-soft)] text-[var(--ds-color-warning)]">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[var(--ds-color-foreground)]">
              Private controls remain unavailable
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--ds-color-foreground-muted)]">
              The returned reference <strong className="break-all text-[var(--ds-color-foreground)]">{bookingId}</strong> does not match the booking recovery saved on this device. No payment or booking status has been inferred.
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--ds-color-foreground-muted)]">
              Contact support with the returned reference for safe assistance. To view a different booking already saved on this device, open the clean booking page deliberately.
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/contact-us" variant="primary">Contact support</ButtonLink>
          <Button type="button" variant="outline" onClick={() => window.location.reload()}>
            View saved booking
          </Button>
        </div>
      </Surface>
    </main>
  );
}

export function BookingPageClient() {
  const submittedBooking = useBookingStore((state) => state.submittedBooking);
  const routeState = useRouteMetrics(!submittedBooking);
  const returnState = useBookingReturn();
  const { presetNotice, dismissPresetNotice } = useBookingPreset();

  return (
    <>
      <FareConfigSync />
      {returnState.kind === "recovery-unavailable" ? (
        <BookingRecoveryUnavailable bookingId={returnState.bookingId} />
      ) : submittedBooking ? (
        <BookingStatusPanel returnState={returnState} />
      ) : (
        <main id="main-content" tabIndex={-1} className="pb-20 outline-none">
          <section className="relative overflow-hidden border-b border-[var(--ds-color-border)] bg-[var(--ds-color-canvas-subtle)] px-4 py-12 sm:px-6 sm:py-16">
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[var(--ds-color-accent)] to-transparent opacity-50" aria-hidden="true" />
            <div className="mx-auto max-w-6xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ds-color-accent)]">{defaultBookingPageContent.eyebrow}</p>
              <h1 className="mt-3 max-w-3xl font-[family-name:var(--ds-font-display)] text-4xl leading-[1.05] text-[var(--ds-color-foreground)] sm:text-5xl lg:text-6xl">
                {defaultBookingPageContent.title}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--ds-color-foreground-muted)] sm:text-lg">
                {defaultBookingPageContent.description}
              </p>
            </div>
          </section>

          <div className="mx-auto max-w-6xl px-4 pt-7 sm:px-6">
            {presetNotice && (
              <div role="status" className="mb-5 flex items-start justify-between gap-4 rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-accent-soft)] p-4 text-sm text-[var(--ds-color-foreground)]">
                <div><strong>{presetNotice.title}</strong><p className="mt-1 leading-6 text-[var(--ds-color-foreground-muted)]">{presetNotice.message}</p></div>
                <Button type="button" variant="ghost" size="icon" aria-label="Dismiss preset message" onClick={dismissPresetNotice}><X className="h-4 w-4" aria-hidden="true" /></Button>
              </div>
            )}
            <BookingComposer routeState={routeState} />
          </div>
        </main>
      )}
    </>
  );
}
