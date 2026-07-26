"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button, ButtonLink } from "@/design-system/primitives";
import { useBookingStore } from "@/features/booking/store/booking-store";
import {
  DEFAULT_PASSENGER_COUNT,
  normalizePassengerCount,
  PASSENGER_OPTIONS,
} from "@/features/booking/domain/booking-options";
import type { PassengerCount } from "@/features/booking/types/booking";
import { resolveLocationFromText } from "@/features/booking/lib/locations";
import { toSydneyDateTimeLocalValue } from "@/features/booking/lib/fare-config";
import { trackTaxiActivation } from "@/features/analytics/client";
import styles from "@/features/public-site/components/luxe-homepage.module.css";

type TripTab = "one-way" | "return" | "hourly";

const TABS: readonly { id: TripTab; label: string }[] = [
  { id: "one-way", label: "One Way" },
  { id: "return", label: "Return" },
  { id: "hourly", label: "Hourly Hire" },
];

/** Display-only vehicle classes for the quote widget (booking keeps its own options). */
const VEHICLE_TYPES = [
  "Executive Sedan",
  "Luxury VIP Sedan",
  "Luxury SUV",
  "People Mover",
  "Ultra-Luxury",
] as const;

/**
 * "Instant booking" card — One Way / Return / Hourly Hire tabs.
 * One Way & Return prefill the booking store and continue into /booking
 * (same contract as the hero JourneyLauncher). Hourly Hire is an enquiry
 * that points to the contact page — no hourly product exists in the backend.
 */
export function LuxeInstantBooking() {
  const router = useRouter();
  const [tab, setTab] = useState<TripTab>("one-way");
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [passengers, setPassengers] = useState<PassengerCount>(DEFAULT_PASSENGER_COUNT);
  const [vehicleType, setVehicleType] = useState<string>(VEHICLE_TYPES[0]);
  const [submitted, setSubmitted] = useState(false);

  const todaySydney = useMemo(
    () => toSydneyDateTimeLocalValue(new Date()).slice(0, 10),
    [],
  );

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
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
    if (date && time) {
      state.setBookingType("later");
      state.setScheduledAt(`${date}T${time}`);
    } else {
      state.setBookingType("now");
      state.setScheduledAt("");
    }
    state.setPassengerCount(passengers);

    setSubmitted(true);
    router.push("/booking");
  }

  return (
    <div className={styles.panel} id="instant-booking">
      <h2 className={styles.panelTitle}>Instant booking</h2>

      <div className={styles.bookingTabs} role="tablist" aria-label="Trip type">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            data-active={tab === item.id}
            className={styles.bookingTab}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "hourly" ? (
        <div className={styles.bookingForm}>
          <p className={styles.bookingNote}>
            Hourly hire is arranged directly with our team — tell us your hours, vehicle class and
            itinerary and we will confirm a fixed quote. Current selection: {vehicleType}.
          </p>
          <ButtonLink href="/contact-us" variant="primary" shape="pill" className={styles.bookingSubmit}>
            Enquire about hourly hire
            <ArrowRight aria-hidden="true" size={18} strokeWidth={1.8} />
          </ButtonLink>
        </div>
      ) : (
        <form className={styles.bookingForm} onSubmit={handleSubmit} noValidate>
          <div className={styles.bookingField}>
            <label className={styles.bookingFieldLabel} htmlFor="instant-pickup">
              Pickup location
            </label>
            <input
              id="instant-pickup"
              className={styles.bookingInput}
              type="text"
              autoComplete="street-address"
              placeholder="Enter pickup location"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
            />
          </div>

          <div className={styles.bookingField}>
            <label className={styles.bookingFieldLabel} htmlFor="instant-destination">
              Drop-off location
            </label>
            <input
              id="instant-destination"
              className={styles.bookingInput}
              type="text"
              placeholder="Enter drop-off location"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            />
          </div>

          <div className={styles.bookingField}>
            <label className={styles.bookingFieldLabel} htmlFor="instant-date">
              Date
            </label>
            <input
              id="instant-date"
              className={styles.bookingInput}
              type="date"
              min={todaySydney}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className={styles.bookingField}>
            <label className={styles.bookingFieldLabel} htmlFor="instant-time">
              Time
            </label>
            <input
              id="instant-time"
              className={styles.bookingInput}
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>

          <div className={styles.bookingField}>
            <label className={styles.bookingFieldLabel} htmlFor="instant-passengers">
              Passengers
            </label>
            <select
              id="instant-passengers"
              className={`${styles.bookingInput} ${styles.bookingSelect}`}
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

          <div className={styles.bookingField}>
            <label className={styles.bookingFieldLabel} htmlFor="instant-vehicle">
              Vehicle type
            </label>
            <select
              id="instant-vehicle"
              className={`${styles.bookingInput} ${styles.bookingSelect}`}
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
            >
              {VEHICLE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {tab === "return" ? (
            <p className={styles.bookingNote}>
              Return journeys are confirmed as a second trip — our team will arrange the return leg
              after your first booking request.
            </p>
          ) : null}

          <Button
            type="submit"
            variant="primary"
            loading={submitted}
            loadingLabel="Opening booking…"
            className={styles.bookingSubmit}
          >
            Get instant quote
            <ArrowRight aria-hidden="true" size={18} strokeWidth={1.8} />
          </Button>
        </form>
      )}
    </div>
  );
}
