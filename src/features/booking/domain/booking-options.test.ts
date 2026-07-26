import { describe, expect, it } from "vitest";
import {
  ELEVEN_SEATER_VEHICLE_NAME,
  getDisallowedVehicles,
  MAXI_VEHICLE_NAME,
  normalizeLuggage,
  normalizePassengerCount,
  normalizeVehicleName,
  resolveVehicleSelectionForPassengerCount,
  WHEELCHAIR_VEHICLE_NAME,
} from "./booking-options";

describe("booking option rules", () => {
  it.each([
    [4, []],
    [5, ["Sedan", "Premium"]],
    [7, ["Sedan", "Premium"]],
    [8, ["Sedan", "Premium", "Maxi", WHEELCHAIR_VEHICLE_NAME]],
    [11, ["Sedan", "Premium", "Maxi", WHEELCHAIR_VEHICLE_NAME]],
  ] as const)("applies vehicle guidance at the %i-passenger boundary", (passengers, expected) => {
    expect(getDisallowedVehicles(passengers)).toEqual(expected);
  });

  it("falls back for capacity and restores the previous selection when it becomes valid", () => {
    const fallback = resolveVehicleSelectionForPassengerCount("Premium", 5, null);
    expect(fallback).toEqual({ vehicle: MAXI_VEHICLE_NAME, vehicleToRestore: "Premium" });

    expect(
      resolveVehicleSelectionForPassengerCount(
        fallback.vehicle,
        4,
        fallback.vehicleToRestore,
      ),
    ).toEqual({ vehicle: "Premium", vehicleToRestore: null });

    expect(resolveVehicleSelectionForPassengerCount("Maxi", 8, null).vehicle).toBe(
      ELEVEN_SEATER_VEHICLE_NAME,
    );
  });

  it("normalizes legacy vehicle aliases and invalid persisted ranges", () => {
    expect(normalizeVehicleName("Standard")).toBe("Sedan");
    expect(normalizeVehicleName("Wheel chair")).toBe(WHEELCHAIR_VEHICLE_NAME);
    expect(normalizeVehicleName("11 seeter")).toBe(ELEVEN_SEATER_VEHICLE_NAME);
    expect(normalizePassengerCount(12)).toBe(1);
    expect(normalizeLuggage(-1)).toBe(0);
    expect(normalizeLuggage(7)).toBe(7);
  });
});
