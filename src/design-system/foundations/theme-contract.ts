export const PUBLIC_THEME_STORAGE_KEY = "nst-public-theme-v1";
export const PUBLIC_THEME_ATTRIBUTE = "data-public-theme";
export const PUBLIC_THEME_COLOR_META_SELECTOR =
  'meta[name="theme-color"][data-public-theme-color]';

export const PUBLIC_THEME_COLORS = {
  light: "#F6F3EC",
  dark: "#0B0E13",
} as const;

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = Exclude<ThemePreference, "system">;

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

export function resolveTheme(
  preference: ThemePreference,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (preference === "system") {
    return systemPrefersDark ? "dark" : "light";
  }

  return preference;
}

export function readThemePreference(storage: Pick<Storage, "getItem">): ThemePreference {
  try {
    const value = storage.getItem(PUBLIC_THEME_STORAGE_KEY);
    return isThemePreference(value) ? value : "system";
  } catch {
    return "system";
  }
}
