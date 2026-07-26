// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  submittedBooking: null as null | { bookingId: string },
  passengerCount: 1,
  hydrated: true,
  hydrationCallback: null as null | (() => void),
  setAirportMode: vi.fn(),
  setBookingType: vi.fn(),
  setBabySeat: vi.fn(),
  setVehicle: vi.fn(),
  trackStarted: vi.fn(),
}));

vi.mock("@/features/analytics/client", () => ({
  trackTaxiFormStarted: mocks.trackStarted,
}));

vi.mock("@/features/booking/store/booking-store", () => ({
  WHEELCHAIR_VEHICLE_NAME: "Wheelchair accessible taxi",
  useBookingStore: {
    getState: () => ({
      submittedBooking: mocks.submittedBooking,
      passengerCount: mocks.passengerCount,
      setAirportMode: mocks.setAirportMode,
      setBookingType: mocks.setBookingType,
      setBabySeat: mocks.setBabySeat,
      setVehicle: mocks.setVehicle,
    }),
    persist: {
      hasHydrated: () => mocks.hydrated,
      onFinishHydration: (callback: () => void) => {
        mocks.hydrationCallback = callback;
        return () => {
          mocks.hydrationCallback = null;
        };
      },
    },
  },
}));

import { useBookingPreset } from "./use-booking-preset";

function setUrl(value: string) {
  window.history.replaceState({}, "", value);
}

beforeEach(() => {
  mocks.submittedBooking = null;
  mocks.passengerCount = 1;
  mocks.hydrated = true;
  mocks.hydrationCallback = null;
  mocks.setAirportMode.mockReset();
  mocks.setBookingType.mockReset();
  mocks.setBabySeat.mockReset();
  mocks.setVehicle.mockReset();
  mocks.trackStarted.mockReset();
  setUrl("/booking");
});

afterEach(cleanup);

describe("useBookingPreset", () => {
  it("applies a valid preset once and removes only the interpreted parameter", async () => {
    setUrl("/booking?preset=baby-seat&utm_source=homepage#requirements");
    const first = renderHook(() => useBookingPreset());

    await waitFor(() => expect(mocks.setBabySeat).toHaveBeenCalledWith(true));
    expect(first.result.current.presetNotice?.title).toBe("Baby seat requested");
    expect(window.location.search).toBe("?utm_source=homepage");
    expect(window.location.hash).toBe("#requirements");
    expect(mocks.trackStarted).toHaveBeenCalledTimes(1);

    first.unmount();
    const second = renderHook(() => useBookingPreset());
    expect(second.result.current.presetNotice).toBeNull();
    expect(mocks.setBabySeat).toHaveBeenCalledTimes(1);
  });

  it("waits for persisted state before applying a preset", async () => {
    mocks.hydrated = false;
    setUrl("/booking?preset=later");
    const hook = renderHook(() => useBookingPreset());

    expect(mocks.setBookingType).not.toHaveBeenCalled();
    expect(window.location.search).toBe("?preset=later");

    act(() => mocks.hydrationCallback?.());

    await waitFor(() => expect(mocks.setBookingType).toHaveBeenCalledWith("later"));
    expect(hook.result.current.presetNotice?.title).toBe("Future booking selected");
    expect(window.location.search).toBe("");
  });

  it("cleans the query but never mutates a submitted booking", async () => {
    mocks.submittedBooking = { bookingId: "saved-booking" };
    setUrl("/booking?preset=airport&utm_medium=shortcut");
    const hook = renderHook(() => useBookingPreset());

    await waitFor(() => expect(window.location.search).toBe("?utm_medium=shortcut"));
    expect(mocks.setAirportMode).not.toHaveBeenCalled();
    expect(mocks.trackStarted).not.toHaveBeenCalled();
    expect(hook.result.current.presetNotice).toBeNull();
  });

  it("reports an accessible-option conflict without creating an invalid combination", async () => {
    mocks.passengerCount = 8;
    setUrl("/booking?preset=accessible");
    const hook = renderHook(() => useBookingPreset());

    await waitFor(() =>
      expect(hook.result.current.presetNotice?.title).toBe("Accessible option not changed"),
    );
    expect(mocks.setVehicle).not.toHaveBeenCalled();
    expect(mocks.trackStarted).not.toHaveBeenCalled();
    expect(window.location.search).toBe("");
  });
});
