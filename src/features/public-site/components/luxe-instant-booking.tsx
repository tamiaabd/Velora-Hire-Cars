"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button, ButtonLink } from "@/design-system/primitives";
import { useBookingStore } from "@/features/booking/store/booking-store";
import {
  BOOKING_VEHICLE_OPTIONS,
  DEFAULT_PASSENGER_COUNT,
  DEFAULT_VEHICLE_NAME,
  isVehicleAllowedForPassengerCount,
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

export function LuxeInstantBooking() {
  const router = useRouter();
  const [tab, setTab] = useState<TripTab>("one-way");
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [passengers, setPassengers] = useState<PassengerCount>(DEFAULT_PASSENGER_COUNT);
  const [vehicleType, setVehicleType] = useState<string>(DEFAULT_VEHICLE_NAME);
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
    if (isVehicleAllowedForPassengerCount(vehicleType, passengers)) {
      state.setVehicle(vehicleType);
    }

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

      {tab !== "one-way" ? (
        <div className={styles.bookingForm}>
          <p className={styles.bookingNote}>
            {tab === "hourly" ? "Tell dispatch your hours and itinerary." : "Tell dispatch your pickup and return times."}
          </p>
          <ButtonLink href="/contact-us" variant="primary" shape="pill" className={styles.bookingSubmit}>
            {tab === "hourly" ? "Enquire about hourly hire" : "Enquire about a return trip"}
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
              onChange={(event) => {
                const count = normalizePassengerCount(Number(event.target.value));
                setPassengers(count);
                if (!isVehicleAllowedForPassengerCount(vehicleType, count)) {
                  const compatible = BOOKING_VEHICLE_OPTIONS.find((option) => isVehicleAllowedForPassengerCount(option.name, count));
                  setVehicleType(compatible?.name ?? DEFAULT_VEHICLE_NAME);
                }
              }}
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
              {BOOKING_VEHICLE_OPTIONS.map((option) => (
                <option key={option.name} value={option.name} disabled={!isVehicleAllowedForPassengerCount(option.name, passengers)}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <Button
            type="submit"
            variant="primary"
            loading={submitted}
            loadingLabel="Opening booking…"
            className={styles.bookingSubmit}
          >
            Continue booking
            <ArrowRight aria-hidden="true" size={18} strokeWidth={1.8} />
          </Button>
        </form>
      )}
    </div>
  );
}
