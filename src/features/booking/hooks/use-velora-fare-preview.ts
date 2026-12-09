"use client";

import { useEffect, useMemo, useState } from "react";
import { hasActiveAirportTerminal, type BookingPayloadSource } from "@/features/booking/domain/booking-payload";
import { getVeloraFarePreview } from "@/features/booking/lib/booking-service";
import { parseSydneyDateTimeLocal } from "@/features/booking/lib/fare-config";
import type { VeloraFarePreview, VeloraFarePreviewRequest } from "@/features/booking/types/booking";

export type FarePreviewState =
  | { status: "incomplete" | "loading" }
  | { status: "unavailable"; retry: () => void }
  | { status: "ready"; fare: VeloraFarePreview };

type FarePreviewInput = Pick<BookingPayloadSource,
  "pickup" | "destination" | "stops" | "bookingType" | "scheduledAt" | "vehicle" |
  "passengerCount" | "babySeat" | "airportMode" | "airportDirection" | "airportTerminalId"
>;

export function useVeloraFarePreview({
  pickup, destination, stops, bookingType, scheduledAt, vehicle, passengerCount, babySeat,
  airportMode, airportDirection, airportTerminalId,
}: FarePreviewInput): FarePreviewState {
  const request = useMemo<VeloraFarePreviewRequest | null>(() => {
    if (!pickup || !destination || (bookingType === "later" && !parseSydneyDateTimeLocal(scheduledAt))) return null;
    const stopsForPreview = stops.flatMap(({ location }) => location ? [location] : []);
    if (stopsForPreview.length !== stops.length) return null;
    const activeTerminal = hasActiveAirportTerminal({ airportMode, airportTerminalId });
    return {
      pickup, destination, stops: stopsForPreview, bookingType, vehicle, passengerCount, babySeat,
      scheduledAt: bookingType === "later" ? scheduledAt : null,
      airportDirection: activeTerminal ? airportDirection : null,
      airportTerminalId: activeTerminal ? airportTerminalId : null,
    };
  }, [pickup, destination, stops, bookingType, scheduledAt, vehicle, passengerCount, babySeat, airportMode, airportDirection, airportTerminalId]);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    request: VeloraFarePreviewRequest;
    attempt: number;
    fare: VeloraFarePreview | null;
  } | null>(null);

  useEffect(() => {
    if (!request) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const fare = await getVeloraFarePreview(request);
        if (!cancelled) setResult({ request, attempt, fare });
      } catch {
        if (!cancelled) setResult({ request, attempt, fare: null });
      }
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [request, attempt]);

  if (!request) return { status: "incomplete" };
  if (result?.request !== request || result.attempt !== attempt) return { status: "loading" };
  if (!result.fare) return { status: "unavailable", retry: () => setAttempt((previous) => previous + 1) };
  return { status: "ready", fare: result.fare };
}
