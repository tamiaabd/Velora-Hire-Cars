"use client";

import { Laptop, Moon, Sun } from "lucide-react";
import { usePublicTheme, type ThemePreference } from "../foundations";
import { SegmentedControl } from "./segmented-control";

const options = [
  { value: "light", label: "Light", icon: <Sun aria-hidden className="h-4 w-4" /> },
  { value: "dark", label: "Dark", icon: <Moon aria-hidden className="h-4 w-4" /> },
  { value: "system", label: "System", icon: <Laptop aria-hidden className="h-4 w-4" /> },
] as const;

export interface ThemeSelectorProps {
  className?: string;
  compact?: boolean;
}

export function ThemeSelector({ className, compact = false }: ThemeSelectorProps) {
  const { preference, setPreference } = usePublicTheme();
  return (
    <SegmentedControl<ThemePreference>
      label="Color theme"
      value={preference}
      onValueChange={setPreference}
      options={options.map((option) => ({
        ...option,
        label: compact ? <span className="ds-sr-only">{option.label}</span> : option.label,
      }))}
      className={className}
      size="sm"
    />
  );
}
