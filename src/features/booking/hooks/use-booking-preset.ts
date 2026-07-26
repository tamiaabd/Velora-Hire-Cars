"use client";

import { useCallback, useEffect, useState } from "react";
import { useBookingStore, WHEELCHAIR_VEHICLE_NAME } from "@/features/booking/store/booking-store";
import { trackTaxiFormStarted } from "@/features/analytics/client";

export type BookingPreset = "airport" | "later" | "baby-seat" | "accessible";

export interface BookingPresetNotice {
  tone: "success" | "warning";
  title: string;
  message: string;
}

const PRESETS = new Set<BookingPreset>(["airport", "later", "baby-seat", "accessible"]);

function removePresetFromUrl() {
  const url = new URL(window.location.href);
  url.searchParams.delete("preset");
  window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
}

export function useBookingPreset() {
  const [notice, setNotice] = useState<BookingPresetNotice | null>(null);

  useEffect(() => {
    let disposed = false;

    function applyPreset() {
      if (disposed) return;

      const rawPreset = new URL(window.location.href).searchParams.get("preset");
      if (!rawPreset) return;

      removePresetFromUrl();
      if (!PRESETS.has(rawPreset as BookingPreset)) return;

      const state = useBookingStore.getState();
      if (state.submittedBooking) return;

      const preset = rawPreset as BookingPreset;
      if (preset === "airport") {
        state.setAirportMode(true);
        setNotice({
          tone: "success",
          title: "Airport trip selected",
          message: "Choose pickup or drop-off and add a terminal if you know it.",
        });
      } else if (preset === "later") {
        state.setBookingType("later");
        setNotice({
          tone: "success",
          title: "Future booking selected",
          message: "Add your preferred pickup date and Sydney time.",
        });
      } else if (preset === "baby-seat") {
        state.setBabySeat(true);
        setNotice({
          tone: "success",
          title: "Baby seat requested",
          message: "The request is subject to availability and may add a surcharge.",
        });
      } else if (state.passengerCount >= 8) {
        setNotice({
          tone: "warning",
          title: "Accessible option not changed",
          message: "The accessible category currently accepts requests for up to seven passengers.",
        });
        return;
      } else {
        state.setVehicle(WHEELCHAIR_VEHICLE_NAME);
        setNotice({
          tone: "success",
          title: "Accessible vehicle requested",
          message: "Dispatch will confirm vehicle availability after you submit the request.",
        });
      }

      trackTaxiFormStarted();
    }

    if (useBookingStore.persist.hasHydrated()) {
      applyPreset();
    } else {
      const unsubscribe = useBookingStore.persist.onFinishHydration(applyPreset);
      return () => {
        disposed = true;
        unsubscribe();
      };
    }

    return () => {
      disposed = true;
    };
  }, []);

  const dismiss = useCallback(() => setNotice(null), []);
  return { presetNotice: notice, dismissPresetNotice: dismiss };
}
