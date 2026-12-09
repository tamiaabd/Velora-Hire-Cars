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

  it("records a showcase model preference against its booking class", () => {
    const store = useBookingStore.getState();

    store.setVehicle("Premium", "Rolls-Royce Ghost");
    expect(useBookingStore.getState()).toMatchObject({
      vehicle: "Premium",
      vehiclePreference: "Rolls-Royce Ghost",
    });

    // A preference that books under another class is rejected.
    store.setVehicle("Sedan", "Rolls-Royce Ghost");
    expect(useBookingStore.getState()).toMatchObject({
      vehicle: "Sedan",
      vehiclePreference: null,
    });

    // Utility/class-only requests clear the preference.
    store.setVehicle("Premium", "Rolls-Royce Ghost");
    useBookingStore.getState().setVehicle("Wheelchair accessible taxi", null);
    expect(useBookingStore.getState()).toMatchObject({
      vehicle: "Wheelchair accessible taxi",
      vehiclePreference: null,
    });
  });

  it("drops the preference when a passenger change forces a class swap", () => {
    const store = useBookingStore.getState();

    store.setVehicle("Premium", "Rolls-Royce Ghost");
    useBookingStore.getState().setPassengerCount(6);
    expect(useBookingStore.getState()).toMatchObject({
      vehicle: "Maxi",
      vehiclePreference: null,
    });

    // When the class survives the passenger change, the preference survives too.
    useBookingStore.getState().setVehicle("Maxi", "Mercedes-Benz V-Class");
    useBookingStore.getState().setPassengerCount(7);
    expect(useBookingStore.getState()).toMatchObject({
      vehicle: "Maxi",
      vehiclePreference: "Mercedes-Benz V-Class",
    });
  });
});
