"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Clock4,
  MapPin,
  Navigation,
  Plane,
  Users,
} from "lucide-react";
import { Button } from "@/design-system/primitives/button";
import { useBookingStore } from "@/features/booking/store/booking-store";
import {
  DEFAULT_PASSENGER_COUNT,
  normalizePassengerCount,
  PASSENGER_OPTIONS,
  WHEELCHAIR_VEHICLE_NAME,
} from "@/features/booking/domain/booking-options";
import type { PassengerCount } from "@/features/booking/types/booking";
import { resolveLocationFromText } from "@/features/booking/lib/locations";
import { toSydneyDateTimeLocalValue } from "@/features/booking/lib/fare-config";
import { trackTaxiActivation } from "@/features/analytics/client";
import styles from "@/features/public-site/components/public-homepage.module.css";

/**
 * JourneyLauncher — a compact booking-START bar rendered inside the homepage
 * hero, directly under the hero copy column.
 *
 * Guardrails (amendment 9): it does NOT calculate route/fare, validate, or hold
 * booking state beyond the user-typed values. It writes pickup/destination
 * (as `source: "manual"` Locations, which the booking page's Places flow will
 * verify), the requested timing, and the passenger count into the existing
 * booking store, then navigates to /booking where the request is
 * produced. Preset quick-links reuse the existing `?preset=` query contract.
 * Activation analytics fires only on a real submit, never during render.
 */

interface LauncherPresetLink {
  preset: "airport" | "later" | "accessible";
  label: string;
  icon: typeof Plane;
}

const PRESET_LINKS: readonly LauncherPresetLink[] = [
  { preset: "airport", label: "Airport transfer", icon: Plane },
  { preset: "later", label: "Schedule booking", icon: Clock4 },
];

export function JourneyLauncher() {
  const router = useRouter();
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [passengers, setPassengers] = useState<PassengerCount>(DEFAULT_PASSENGER_COUNT);
  const [submitted, setSubmitted] = useState(false);

  // Sydney-local "today" for the date min bound. `new Date()` is fine here: it
  // only feeds the `min` attribute (never visible text), mirroring date-time-section.
  const todaySydney = useMemo(
    () => toSydneyDateTimeLocalValue(new Date()).slice(0, 10),
    [],
  );

  function fillNow(field: "date" | "time") {
    const sydneyNow = toSydneyDateTimeLocalValue(new Date());
    if (field === "date") {
      setDate(sydneyNow.slice(0, 10));
    } else {
      setTime(sydneyNow.slice(11, 16));
    }
  }

  function commitForm(preset?: "airport" | "later" | "accessible") {
    // Fire activation exactly once on a meaningful user action.
    trackTaxiActivation();

    const state = useBookingStore.getState();
    if (pickup.trim()) {
      const pickupLocation = resolveLocationFromText(pickup.trim(), "pickup");
      if (pickupLocation) state.setPickup(pickupLocation);
    }
    if (destination.trim()) {
      const destinationLocation = resolveLocationFromText(destination.trim(), "destination");
      if (destinationLocation) state.setDestination(destinationLocation);
    }

    // Timing: a full date + time schedules a "later" trip; otherwise "now".
    if (date && time) {
      state.setBookingType("later");
      state.setScheduledAt(`${date}T${time}`);
    } else {
      state.setBookingType("now");
      state.setScheduledAt("");
    }

    state.setPassengerCount(passengers);

    // Preset quick-links also configure the relevant request option safely.
    if (preset === "airport") state.setAirportMode(true);
    if (preset === "later") state.setBookingType("later");
    if (preset === "accessible" && passengers < 8) {
      state.setVehicle(WHEELCHAIR_VEHICLE_NAME);
    }

    const query = preset ? `?preset=${preset}` : "";
    setSubmitted(true);
    router.push(`/booking${query}`);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    commitForm();
  }

  return (
    <section className={styles.launcherEmbedded} aria-labelledby="launcher-title">
      <h2 id="launcher-title" className="sr-only">
        Start your journey
      </h2>
      <div className={styles.launcher}>
        <form className={styles.launcherForm} onSubmit={handleSubmit} noValidate>
          <div className={styles.launcherField}>
            <div className={styles.launcherFieldHead}>
              <label className={styles.launcherLabel} htmlFor="launcher-pickup">
                <MapPin aria-hidden="true" size={15} /> Pickup
              </label>
            </div>
            <input
              id="launcher-pickup"
              className={styles.launcherInput}
              type="text"
              inputMode="text"
              autoComplete="street-address"
              placeholder="Suburb, street, or address"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
            />
          </div>

          <div className={styles.launcherField}>
            <div className={styles.launcherFieldHead}>
              <label className={styles.launcherLabel} htmlFor="launcher-destination">
                <Navigation aria-hidden="true" size={15} /> Drop
              </label>
            </div>
            <input
              id="launcher-destination"
              className={styles.launcherInput}
              type="text"
              inputMode="text"
              placeholder="Where are you going?"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            />
          </div>

          <div className={styles.launcherField}>
            <div className={styles.launcherFieldHead}>
              <label className={styles.launcherLabel} htmlFor="launcher-date">
                <CalendarDays aria-hidden="true" size={15} /> Date
              </label>
              <button
                type="button"
                className={styles.launcherQuick}
                onClick={() => fillNow("date")}
              >
                Today
              </button>
            </div>
            <div className={styles.launcherDateTime} data-empty={!date}>
              <input
                id="launcher-date"
                className={styles.launcherInput}
                type="date"
                min={todaySydney}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
              {!date && <span className={styles.launcherDateTimeHint} aria-hidden="true">Select date</span>}
            </div>
          </div>

          <div className={styles.launcherField}>
            <div className={styles.launcherFieldHead}>
              <label className={styles.launcherLabel} htmlFor="launcher-time">
                <Clock3 aria-hidden="true" size={15} /> Time
              </label>
              <button
                type="button"
                className={styles.launcherQuick}
                onClick={() => fillNow("time")}
              >
                Now
              </button>
            </div>
            <div className={styles.launcherDateTime} data-empty={!time}>
              <input
                id="launcher-time"
                className={styles.launcherInput}
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
              {!time && <span className={styles.launcherDateTimeHint} aria-hidden="true">Select time</span>}
            </div>
          </div>

          <div className={styles.launcherField}>
            <div className={styles.launcherFieldHead}>
              <label className={styles.launcherLabel} htmlFor="launcher-passengers">
                <Users aria-hidden="true" size={15} /> Passengers
              </label>
            </div>
            <select
              id="launcher-passengers"
              className={`${styles.launcherInput} ${styles.launcherSelect}`}
              value={passengers}
              onChange={(e) => setPassengers(normalizePassengerCount(Number(e.target.value)))}
            >
              {PASSENGER_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option} {option === 1 ? "passenger" : "passengers"}
                </option>
              ))}
            </select>
          </div>

          <Button
            type="submit"
            variant="primary"
            loading={submitted}
            loadingLabel="Opening booking…"
            className={styles.launcherSubmit}
          >
            Get quote
            <ArrowRight aria-hidden="true" size={18} strokeWidth={1.8} />
          </Button>
        </form>

        <ul className={styles.launcherPresets} aria-label="Quick start options">
          {PRESET_LINKS.map((link) => (
            <li key={link.preset}>
              <button
                type="button"
                className={styles.launcherPreset}
                onClick={() => commitForm(link.preset)}
              >
                <link.icon aria-hidden="true" size={15} />
                {link.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
