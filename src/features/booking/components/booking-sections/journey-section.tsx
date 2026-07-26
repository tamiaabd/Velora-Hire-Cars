"use client";

import { LocateFixed, Plane, Plus, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { trackTaxiFormStarted } from "@/features/analytics/client";
import { LocationInput } from "@/features/booking/components/location-input";
import {
  AUSTRALIAN_PLACE_PRESETS,
  createCurrentLocation,
  geocodeAddressToLocation,
  SYDNEY_AIRPORT_TERMINALS,
  type AirportTerminal,
} from "@/features/booking/lib/locations";
import { hasGoogleMapsKey, loadGoogleMapsLibrary } from "@/features/booking/lib/google-maps";
import {
  MAX_DESTINATIONS_TOTAL,
  useBookingStore,
} from "@/features/booking/store/booking-store";
import type { AirportDirection, Location } from "@/features/booking/types/booking";
import { Button } from "@/design-system/primitives/button";
import { Input } from "@/design-system/primitives/input";
import { Switch } from "@/design-system/primitives/switch";
import { BookingSection } from "@/design-system/patterns/booking-section";
import { cn } from "@/lib/utils";
import { FieldDescription, FieldLabel, InlineFieldError } from "./shared";

const SYDNEY_AIRPORT_PRESET = AUSTRALIAN_PLACE_PRESETS.find(
  (place) => place.id === "sydney-airport",
);

function buildTerminalLocation(terminal: AirportTerminal): Location {
  return {
    id: `terminal-${terminal.id}`,
    label: terminal.name,
    address: terminal.address,
    lat: SYDNEY_AIRPORT_PRESET?.lat ?? -33.9399,
    lng: SYDNEY_AIRPORT_PRESET?.lng ?? 151.1753,
    source: "preset",
  };
}

function getCurrentPosition() {
  return new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      maximumAge: 300_000,
      timeout: 6_000,
    });
  });
}

function describeGeolocationError(error: unknown) {
  const code = (error as { code?: number } | null)?.code;
  if (code === 1) return "Location permission was denied. Allow access or enter the pickup manually.";
  if (code === 3) return "Finding your location took too long. Try again or enter it manually.";
  return "Current location is unavailable. Enter the pickup manually.";
}

export interface JourneySectionProps {
  errorFor: (field: string) => string | undefined;
  isRouteCalculating: boolean;
  onInteract: (field: string) => void;
  routeError: string | null;
}

export function JourneySection({
  errorFor,
  isRouteCalculating,
  onInteract,
  routeError,
}: JourneySectionProps) {
  const pickup = useBookingStore((state) => state.pickup);
  const destination = useBookingStore((state) => state.destination);
  const stops = useBookingStore((state) => state.stops);
  const airportMode = useBookingStore((state) => state.airportMode);
  const airportDirection = useBookingStore((state) => state.airportDirection);
  const airportTerminalId = useBookingStore((state) => state.airportTerminalId);
  const flightNumber = useBookingStore((state) => state.flightNumber);
  const setPickup = useBookingStore((state) => state.setPickup);
  const setDestination = useBookingStore((state) => state.setDestination);
  const addDestination = useBookingStore((state) => state.addDestination);
  const updateStop = useBookingStore((state) => state.updateStop);
  const removeStop = useBookingStore((state) => state.removeStop);
  const setAirportMode = useBookingStore((state) => state.setAirportMode);
  const setAirportDirection = useBookingStore((state) => state.setAirportDirection);
  const setAirportTerminalId = useBookingStore((state) => state.setAirportTerminalId);
  const setFlightNumber = useBookingStore((state) => state.setFlightNumber);
  const currentLocationRequestRef = useRef(0);
  const terminalRequestRef = useRef(0);
  const manualPickupChangedRef = useRef(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const canAddDestination = Boolean(destination) && stops.length + 1 < MAX_DESTINATIONS_TOTAL;
  const finalDestinationLabel = stops.length > 0 ? `Destination ${stops.length + 1}` : "Destination";
  const manualLocation = useMemo(
    () => [pickup, ...stops.map((stop) => stop.location), destination].find((item) => item?.source === "manual"),
    [destination, pickup, stops],
  );

  function mark(field: string) {
    onInteract(field);
    trackTaxiFormStarted();
  }

  function replaceEndpoint(kind: AirportDirection, location: Location | null) {
    if (airportMode && airportTerminalId && airportDirection === kind) {
      terminalRequestRef.current += 1;
      setAirportTerminalId(null);
      setFlightNumber("");
    }

    if (kind === "pickup") setPickup(location);
    else setDestination(location);
  }

  async function handleUseCurrentLocation() {
    mark("pickup");
    if (typeof navigator === "undefined" || !navigator.geolocation || isLocating) {
      setLocationError("Current location is unavailable in this browser.");
      return;
    }

    const requestId = currentLocationRequestRef.current + 1;
    currentLocationRequestRef.current = requestId;
    manualPickupChangedRef.current = false;
    setIsLocating(true);
    setLocationError("");

    try {
      const { coords } = await getCurrentPosition();
      if (currentLocationRequestRef.current !== requestId || manualPickupChangedRef.current) return;

      if (!hasGoogleMapsKey()) {
        replaceEndpoint(
          "pickup",
          createCurrentLocation(coords.latitude, coords.longitude),
        );
        return;
      }

      const loaded = await loadGoogleMapsLibrary("geocoding");
      if (!loaded) {
        replaceEndpoint(
          "pickup",
          createCurrentLocation(coords.latitude, coords.longitude),
        );
        return;
      }

      const response = await new google.maps.Geocoder().geocode({
        location: { lat: coords.latitude, lng: coords.longitude },
      });
      if (currentLocationRequestRef.current !== requestId || manualPickupChangedRef.current) return;
      const result = response.results[0];
      replaceEndpoint(
        "pickup",
        createCurrentLocation(
          coords.latitude,
          coords.longitude,
          result?.formatted_address,
          result?.place_id,
        ),
      );
    } catch (error) {
      if (currentLocationRequestRef.current === requestId) setLocationError(describeGeolocationError(error));
    } finally {
      if (currentLocationRequestRef.current === requestId) setIsLocating(false);
    }
  }

  function clearAirportDetails() {
    terminalRequestRef.current += 1;
    setAirportMode(false);
    setAirportTerminalId(null);
    setFlightNumber("");
  }

  async function handleSelectTerminal(terminal: AirportTerminal) {
    mark("airportTerminalId");
    const requestId = terminalRequestRef.current + 1;
    terminalRequestRef.current = requestId;
    const direction = airportDirection;
    const fallbackLocation = buildTerminalLocation(terminal);
    setAirportTerminalId(terminal.id);
    const kind = direction === "pickup" ? "pickup" : "destination";
    if (direction === "pickup") setPickup(fallbackLocation);
    else setDestination(fallbackLocation);
    const location = await geocodeAddressToLocation(
      terminal.address,
      kind,
      fallbackLocation,
    );

    if (!location || terminalRequestRef.current !== requestId) return;
    if (direction === "pickup") setPickup(location);
    else setDestination(location);
  }

  function handleDirectionChange(direction: AirportDirection) {
    if (direction === airportDirection) return;
    mark("airportDirection");
    terminalRequestRef.current += 1;
    setAirportDirection(direction);
    setFlightNumber("");
    if (airportTerminalId) {
      setPickup(destination);
      setDestination(pickup);
    }
  }

  return (
    <BookingSection
      id="journey"
      eyebrow="01"
      title="Journey"
      description="Tell us where the trip begins and where you need to go."
      status={errorFor("pickup") || errorFor("destination") || errorFor("route") || errorFor("airportTerminalId") || errorFor("flightNumber") ? "error" : "default"}
    >
      <div className="space-y-5">
        <div className="flex min-h-12 items-center justify-between gap-4 rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface-interactive)] px-4 py-3">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-[var(--ds-color-foreground)]">
              <Plane className="h-4 w-4 text-[var(--ds-color-accent)]" aria-hidden="true" />
              Airport journey
            </p>
            <FieldDescription>Use terminal and flight details when they apply.</FieldDescription>
          </div>
          <Switch
            aria-label="Airport journey"
            checked={airportMode}
            onCheckedChange={(checked) => {
              mark("airportMode");
              if (checked) setAirportMode(true);
              else clearAirportDetails();
            }}
          />
        </div>

        {airportMode && (
          <div className="space-y-4 rounded-[var(--ds-radius-lg)] border border-[var(--ds-color-border)] bg-[var(--ds-color-canvas-subtle)] p-4">
            <fieldset>
              <legend className="text-sm font-semibold text-[var(--ds-color-foreground)]">Airport direction</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(["pickup", "dropoff"] as const).map((direction) => (
                  <Button
                    key={direction}
                    type="button"
                    size="sm"
                    variant={airportDirection === direction ? "primary" : "outline"}
                    aria-pressed={airportDirection === direction}
                    onClick={() => handleDirectionChange(direction)}
                  >
                    {direction === "pickup" ? "Airport pickup" : "Airport drop-off"}
                  </Button>
                ))}
              </div>
            </fieldset>

            <fieldset
              id="airport-terminal"
              tabIndex={-1}
              aria-invalid={Boolean(errorFor("airportTerminalId"))}
              aria-describedby={errorFor("airportTerminalId") ? "airport-terminal-help airport-terminal-error" : "airport-terminal-help"}
            >
              <legend className="text-sm font-semibold text-[var(--ds-color-foreground)]">Terminal <span className="font-normal text-[var(--ds-color-foreground-muted)]">(optional)</span></legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {SYDNEY_AIRPORT_TERMINALS.map((terminal) => (
                  <Button
                    key={terminal.id}
                    type="button"
                    size="sm"
                    variant={airportTerminalId === terminal.id ? "primary" : "outline"}
                    aria-pressed={airportTerminalId === terminal.id}
                    onClick={() => void handleSelectTerminal(terminal)}
                  >
                    {terminal.name}
                  </Button>
                ))}
                {airportTerminalId && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      terminalRequestRef.current += 1;
                      setAirportTerminalId(null);
                      setFlightNumber("");
                    }}
                  >
                    <X className="h-4 w-4" aria-hidden="true" /> Clear
                  </Button>
                )}
              </div>
              <FieldDescription id="airport-terminal-help">
                Terminal selection stays optional. Dispatch confirms the airport request after submission.
              </FieldDescription>
              <InlineFieldError id="airport-terminal-error" message={errorFor("airportTerminalId")} />
            </fieldset>

            {airportTerminalId && airportDirection === "pickup" && (
              <div>
                <FieldLabel htmlFor="flight-number">Flight number</FieldLabel>
                <Input
                  id="flight-number"
                  className="mt-2"
                  value={flightNumber}
                  maxLength={40}
                  invalid={Boolean(errorFor("flightNumber"))}
                  aria-describedby={errorFor("flightNumber") ? "flight-number-error" : "flight-number-help"}
                  onBlur={() => onInteract("flightNumber")}
                  onChange={(event) => {
                    mark("flightNumber");
                    setFlightNumber(event.target.value);
                  }}
                  placeholder="e.g. QF123"
                  autoComplete="off"
                />
                <FieldDescription id="flight-number-help">Required for a selected pickup terminal.</FieldDescription>
                <InlineFieldError id="flight-number-error" message={errorFor("flightNumber")} />
              </div>
            )}
          </div>
        )}

        <div id="field-pickup">
          <LocationInput
            kind="pickup"
            inputId="pickup-location"
            label="Pickup"
            placeholder="Enter a Sydney pickup"
            location={pickup}
            invalid={Boolean(errorFor("pickup"))}
            describedBy={errorFor("pickup") ? "pickup-error" : undefined}
            onLocationChange={(location) => {
              manualPickupChangedRef.current = true;
              mark("pickup");
              replaceEndpoint("pickup", location);
            }}
          />
          <InlineFieldError id="pickup-error" message={errorFor("pickup")} />
          <Button type="button" variant="quiet" size="sm" className="mt-2" loading={isLocating} onClick={() => void handleUseCurrentLocation()}>
            <LocateFixed className="h-4 w-4" aria-hidden="true" />
            {isLocating ? "Finding pickup" : "Use current location"}
          </Button>
          {locationError && <p className="mt-2 text-sm text-[var(--ds-color-warning)]">{locationError}</p>}
        </div>

        {stops.map((slot, index) => (
          <div key={slot.key} id={`field-stop-${slot.key}`} className="relative rounded-[var(--ds-radius-md)] border-l-2 border-[var(--ds-color-border)] pl-4">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-0 top-0"
              onClick={() => removeStop(slot.key)}
              aria-label={`Remove destination ${index + 1}`}
            >
              <X className="h-4 w-4" aria-hidden="true" /> Remove
            </Button>
            <LocationInput
              kind="destination"
              inputId={`stop-${slot.key}`}
              label={`Destination ${index + 1}`}
              placeholder="Add destination"
              location={slot.location}
              invalid={Boolean(errorFor(`stop-${slot.key}`) ?? errorFor("stops"))}
              describedBy={errorFor(`stop-${slot.key}`) || errorFor("stops") ? `stop-${slot.key}-error` : undefined}
              onLocationChange={(location) => {
                mark(`stop-${slot.key}`);
                updateStop(slot.key, location);
              }}
            />
            <InlineFieldError id={`stop-${slot.key}-error`} message={errorFor(`stop-${slot.key}`) ?? errorFor("stops")} />
          </div>
        ))}

        <div id="field-destination">
          <LocationInput
            kind="destination"
            inputId="destination-location"
            label={finalDestinationLabel}
            placeholder="Enter your destination"
            location={destination}
            invalid={Boolean(errorFor("destination"))}
            describedBy={errorFor("destination") ? "destination-error" : undefined}
            prominent={airportMode && airportDirection === "pickup"}
            onLocationChange={(location) => {
              mark("destination");
              replaceEndpoint("dropoff", location);
            }}
          />
          <InlineFieldError id="destination-error" message={errorFor("destination")} />
        </div>

        {canAddDestination && (
          <Button type="button" variant="outline" className="w-full border-dashed" onClick={() => { mark("stops"); addDestination(); }}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Add another destination
          </Button>
        )}

        {manualLocation && (
          <div className="rounded-[var(--ds-radius-md)] border border-[var(--ds-color-warning)]/40 bg-[var(--ds-color-warning-soft)] px-4 py-3 text-sm leading-6 text-[var(--ds-color-foreground)]">
            <strong>Address not yet verified.</strong> We will try to resolve manually entered addresses before calculating the route. Check the wording carefully.
          </div>
        )}

        <div id="booking-route-status" tabIndex={-1} aria-live="polite" className={cn(
          "rounded-[var(--ds-radius-md)] border px-4 py-3 text-sm",
          routeError || errorFor("route")
            ? "border-[var(--ds-color-warning)]/40 bg-[var(--ds-color-warning-soft)] text-[var(--ds-color-foreground)]"
            : "border-[var(--ds-color-border)] bg-[var(--ds-color-surface-interactive)] text-[var(--ds-color-foreground-muted)]",
        )}>
          {!pickup || !destination
            ? "Add pickup and destination to calculate a route and estimate."
            : isRouteCalculating
              ? "Calculating the driving route and estimate…"
              : routeError ?? errorFor("route") ?? "Route ready. Review the estimate in Vehicle and fare."}
        </div>
      </div>
    </BookingSection>
  );
}
