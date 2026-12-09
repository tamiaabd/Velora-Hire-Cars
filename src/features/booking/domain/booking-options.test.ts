import { describe, expect, it } from "vitest";
import {
  BOOKING_SHOWCASE_VEHICLES,
  BOOKING_UTILITY_VEHICLE_OPTIONS,
  ELEVEN_SEATER_VEHICLE_NAME,
  getDisallowedVehicles,
  isKnownVehicleName,
  MAXI_VEHICLE_NAME,
  normalizeLuggage,
  normalizePassengerCount,
  normalizeVehicleName,
  normalizeVehiclePreference,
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

  it("offers all 24 showcase models, each mapped to a known booking class", () => {
    expect(BOOKING_SHOWCASE_VEHICLES).toHaveLength(24);
    for (const vehicle of BOOKING_SHOWCASE_VEHICLES) {
      expect(isKnownVehicleName(vehicle.className)).toBe(true);
    }

    // Utility options are the request-only cards shown after the showcase.
    expect(BOOKING_UTILITY_VEHICLE_OPTIONS.map((option) => option.name)).toEqual([
      WHEELCHAIR_VEHICLE_NAME,
      ELEVEN_SEATER_VEHICLE_NAME,
    ]);
  });

  it("accepts a vehicle preference only for the class it books under", () => {
    expect(normalizeVehiclePreference("Rolls-Royce Ghost", "Premium")).toBe(
      "Rolls-Royce Ghost",
    );
    expect(normalizeVehiclePreference("Rolls-Royce Ghost", "Sedan")).toBeNull();
    expect(normalizeVehiclePreference("Mercedes-Benz V-Class", "Maxi")).toBe(
      "Mercedes-Benz V-Class",
    );
    expect(normalizeVehiclePreference("invented limousine", "Premium")).toBeNull();
    expect(normalizeVehiclePreference(null, "Premium")).toBeNull();
    expect(normalizeVehiclePreference(undefined, "Premium")).toBeNull();
  });
});
