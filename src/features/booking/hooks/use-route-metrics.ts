"use client";

import { useEffect, useRef, useState } from "react";
import { loadGoogleMapsLibraries } from "@/features/booking/lib/google-maps";
import { useBookingStore } from "@/features/booking/store/booking-store";
import type { Location } from "@/features/booking/types/booking";

const ROUTE_ERROR_MESSAGE =
  "We could not calculate this route automatically. Please check the address or call us to confirm your fare.";

function getRouteKey(
  pickup: Location | null,
  waypoints: Location[],
  destination: Location | null,
) {
  if (!pickup || !destination) {
    return "";
  }

  return [pickup.id, ...waypoints.map((waypoint) => waypoint.id), destination.id].join("|");
}

// Google returns a per-leg duration string but no combined total for multi-stop routes, so we
// sum the leg seconds and format a single human-readable total ourselves.
function formatDuration(totalSeconds: number): string | null {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return null;
  }

  const totalMinutes = Math.round(totalSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours <= 0) {
    return `${minutes} min${minutes === 1 ? "" : "s"}`;
  }

  if (minutes === 0) {
    return `${hours} hr${hours === 1 ? "" : "s"}`;
  }

  return `${hours} hr${hours === 1 ? "" : "s"} ${minutes} min${minutes === 1 ? "" : "s"}`;
}

export interface RouteMetricsState {
  isCalculating: boolean;
  routeError: string | null;
}

interface RouteError {
  key: string;
  message: string;
}

/**
 * Headless replacement for the route calculation that used to live inside MapCanvas.
 * Whenever pickup and the final destination are set (and every added stop is resolved), it asks
 * Google Directions for the driving route through any intermediate stops, sums the per-leg
 * distance/duration, and writes the totals into the booking store via setRouteMetrics — which is
 * what drives the fare and Step 1 validation. No map UI.
 *
 * isCalculating and routeError are derived (not synchronously set in the effect) so
 * the effect body only performs async work and ref bookkeeping.
 */
export function useRouteMetrics(enabled = true): RouteMetricsState {
  const pickup = useBookingStore((state) => state.pickup);
  const destination = useBookingStore((state) => state.destination);
  const stops = useBookingStore((state) => state.stops);
  const routeDistanceKm = useBookingStore((state) => state.routeDistanceKm);
  const setRouteMetrics = useBookingStore((state) => state.setRouteMetrics);
  const routeRequestRef = useRef("");
  const [error, setError] = useState<RouteError | null>(null);

  const waypoints = stops
    .map((slot) => slot.location)
    .filter((location): location is Location => location !== null);
  const hasEmptyStop = stops.some((slot) => slot.location === null);
  const routeKey = getRouteKey(pickup, waypoints, destination);
  const canCalculate = enabled && Boolean(pickup && destination) && !hasEmptyStop;

  useEffect(() => {
    const routeWaypoints = stops
      .map((slot) => slot.location)
      .filter((location): location is Location => location !== null);

    if (!enabled || !pickup || !destination || stops.some((slot) => slot.location === null)) {
      routeRequestRef.current = "";
      return;
    }

    let cancelled = false;
    routeRequestRef.current = routeKey;
    const routePickup = pickup;
    const routeDestination = destination;

    async function calculateRoute() {
      try {
        const loaded = await loadGoogleMapsLibraries(["routes"]);

        if (cancelled || routeRequestRef.current !== routeKey) {
          return;
        }

        if (!loaded) {
          setRouteMetrics(null, null);
          setError({ key: routeKey, message: ROUTE_ERROR_MESSAGE });
          return;
        }

        const directionsService = new google.maps.DirectionsService();
        directionsService.route(
          {
            origin: { lat: routePickup.lat, lng: routePickup.lng },
            destination: { lat: routeDestination.lat, lng: routeDestination.lng },
            waypoints: routeWaypoints.map((location) => ({
              location: { lat: location.lat, lng: location.lng },
              stopover: true,
            })),
            travelMode: google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (cancelled || routeRequestRef.current !== routeKey) {
              return;
            }

            const legs =
              status === google.maps.DirectionsStatus.OK && result
                ? result.routes[0]?.legs ?? []
                : [];
            const expectedLegs = routeWaypoints.length + 1;
            const hasAllLegs =
              legs.length === expectedLegs &&
              legs.every((leg) => typeof leg.distance?.value === "number");

            if (!hasAllLegs) {
              setRouteMetrics(null, null);
              setError({ key: routeKey, message: ROUTE_ERROR_MESSAGE });
              return;
            }

            const totalMeters = legs.reduce((sum, leg) => sum + (leg.distance?.value ?? 0), 0);
            const totalSeconds = legs.reduce((sum, leg) => sum + (leg.duration?.value ?? 0), 0);

            if (totalMeters <= 0) {
              setRouteMetrics(null, null);
              setError({ key: routeKey, message: ROUTE_ERROR_MESSAGE });
              return;
            }

            setRouteMetrics(totalMeters / 1000, formatDuration(totalSeconds));
            setError(null);
          },
        );
      } catch {
        if (!cancelled && routeRequestRef.current === routeKey) {
          setRouteMetrics(null, null);
          setError({ key: routeKey, message: ROUTE_ERROR_MESSAGE });
        }
      }
    }

    void calculateRoute();

    return () => {
      cancelled = true;
    };
  }, [enabled, pickup, destination, stops, routeKey, setRouteMetrics]);

  const routeError = canCalculate && error?.key === routeKey ? error.message : null;
  const isCalculating = canCalculate && routeDistanceKm === null && !routeError;

  return { isCalculating, routeError };
}
