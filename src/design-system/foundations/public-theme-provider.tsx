"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  PUBLIC_THEME_ATTRIBUTE,
  PUBLIC_THEME_COLOR_META_SELECTOR,
  PUBLIC_THEME_COLORS,
  PUBLIC_THEME_STORAGE_KEY,
  readThemePreference,
  resolveTheme,
  type ResolvedTheme,
  type ThemePreference,
} from "./theme-contract";

interface PublicThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setPreference: (preference: ThemePreference) => void;
}

const PublicThemeContext = React.createContext<PublicThemeContextValue | null>(null);

function systemPrefersDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

const PUBLIC_THEME_CHANGE_EVENT = "nst-public-theme-change";

function applyResolvedTheme(theme: ResolvedTheme) {
  const root = document.documentElement;
  root.setAttribute(PUBLIC_THEME_ATTRIBUTE, theme);
  root.style.colorScheme = theme;

  const meta = document.querySelector<HTMLMetaElement>(PUBLIC_THEME_COLOR_META_SELECTOR);
  if (meta) {
    meta.content = PUBLIC_THEME_COLORS[theme];
  }
}

export interface PublicThemeProviderProps extends React.HTMLAttributes<HTMLDivElement> {
  initialPreference?: ThemePreference;
}

export function PublicThemeProvider({
  children,
  className,
  initialPreference = "system",
  ...props
}: PublicThemeProviderProps) {
  // Keep the server render deterministic while the pre-paint script owns the
  // document theme. On mount we reconcile React state with that same live
  // preference instead of briefly overwriting a dark system theme with the
  // light server fallback.
  const [preference, setStoredPreference] =
    React.useState<ThemePreference>(initialPreference);
  const [resolvedTheme, setResolvedTheme] = React.useState<ResolvedTheme>(() =>
    resolveTheme(initialPreference, false),
  );

  const applyPreference = React.useCallback((nextPreference: ThemePreference) => {
    const nextResolvedTheme = resolveTheme(nextPreference, systemPrefersDark());
    setStoredPreference(nextPreference);
    setResolvedTheme(nextResolvedTheme);
    applyResolvedTheme(nextResolvedTheme);
  }, []);

  React.useEffect(() => {
    const syncPreference = () => {
      applyPreference(readThemePreference(window.localStorage));
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === PUBLIC_THEME_STORAGE_KEY || event.key === null) syncPreference();
    };

    syncPreference();
    window.addEventListener("storage", handleStorage);
    window.addEventListener(PUBLIC_THEME_CHANGE_EVENT, syncPreference);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(PUBLIC_THEME_CHANGE_EVENT, syncPreference);
    };
  }, [applyPreference]);

  React.useEffect(() => {
    if (preference !== "system") return;

    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemThemeChange = () => {
      const nextResolvedTheme = query.matches ? "dark" : "light";
      setResolvedTheme(nextResolvedTheme);
      applyResolvedTheme(nextResolvedTheme);
    };

    query.addEventListener("change", handleSystemThemeChange);
    return () => query.removeEventListener("change", handleSystemThemeChange);
  }, [preference]);

  React.useEffect(
    () => () => {
      document.documentElement.removeAttribute(PUBLIC_THEME_ATTRIBUTE);
      document.documentElement.style.colorScheme = "";
      const meta = document.querySelector<HTMLMetaElement>(PUBLIC_THEME_COLOR_META_SELECTOR);
      if (meta) meta.content = PUBLIC_THEME_COLORS.light;
    },
    [],
  );

  const setPreference = React.useCallback(
    (nextPreference: ThemePreference) => {
      let persisted = false;
      try {
        window.localStorage.setItem(PUBLIC_THEME_STORAGE_KEY, nextPreference);
        persisted = true;
      } catch {
        // The in-memory selection still works when storage is unavailable.
      }
      applyPreference(nextPreference);
      if (persisted) window.dispatchEvent(new Event(PUBLIC_THEME_CHANGE_EVENT));
    },
    [applyPreference],
  );

  const value = React.useMemo(
    () => ({ preference, resolvedTheme, setPreference }),
    [preference, resolvedTheme, setPreference],
  );

  return (
    <PublicThemeContext.Provider value={value}>
      <div
        className={cn("public-theme-root min-h-screen", className)}
        data-theme={resolvedTheme}
        {...props}
      >
        {children}
      </div>
    </PublicThemeContext.Provider>
  );
}

export function usePublicTheme() {
  const context = React.useContext(PublicThemeContext);
  if (!context) {
    throw new Error("usePublicTheme must be used inside PublicThemeProvider.");
  }
  return context;
}
