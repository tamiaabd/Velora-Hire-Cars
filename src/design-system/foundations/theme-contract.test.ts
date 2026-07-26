import { describe, expect, it } from "vitest";
import { isThemePreference, readThemePreference, resolveTheme } from "./theme-contract";
import { initialThemeSource } from "./initial-theme-script";

describe("public theme contract", () => {
  it("validates public preferences", () => {
    expect(isThemePreference("light")).toBe(true);
    expect(isThemePreference("dark")).toBe(true);
    expect(isThemePreference("system")).toBe(true);
    expect(isThemePreference("midnight")).toBe(false);
  });

  it("resolves the system preference", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
  });

  it("falls back to system for missing, invalid, or unavailable storage", () => {
    expect(readThemePreference({ getItem: () => null })).toBe("system");
    expect(readThemePreference({ getItem: () => "invalid" })).toBe("system");
    expect(readThemePreference({ getItem: () => { throw new Error("blocked"); } })).toBe("system");
  });

  it("ships a pre-paint script for persistence, system resolution, and browser chrome", () => {
    expect(initialThemeSource).toContain("nst-public-theme-v1");
    expect(initialThemeSource).toContain("prefers-color-scheme: dark");
    expect(initialThemeSource).toContain("data-public-theme");
    expect(initialThemeSource).toContain("theme-color");
  });
});
