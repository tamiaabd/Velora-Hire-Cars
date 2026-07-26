import { beforeEach, describe, expect, it } from "vitest";
import { createBookingPersistedState } from "./booking-persistence";
import { useBookingStore } from "./booking-store";

describe("booking store transient and conditional state", () => {
  beforeEach(() => {
    useBookingStore.getState().resetBooking();
  });

  it("clears stale airport-only values when airport mode or terminal is cleared", () => {
    const store = useBookingStore.getState();
    store.setAirportMode(true);
    store.setAirportTerminalId("t1-international");
    store.setFlightNumber("QF123");
    store.setAirportMode(false);

    expect(useBookingStore.getState()).toMatchObject({
      airportMode: false,
      airportTerminalId: null,
      flightNumber: "",
    });
  });

  it("keeps derived fare state out of persistence and has no wizard step state", () => {
    useBookingStore.getState().setRouteMetrics(12, "20 mins");
    const persisted = createBookingPersistedState(useBookingStore.getState());

    expect("step" in persisted).toBe(false);
    expect("step" in useBookingStore.getState()).toBe(false);
    expect("fare" in persisted).toBe(false);
    expect("routeDistanceKm" in persisted).toBe(false);
    expect("routeDurationText" in persisted).toBe(false);
    expect("fareConfig" in persisted).toBe(false);
  });
});
