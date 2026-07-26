"use client";

import { resetMeasurementConsent } from "@/lib/google-ads";
import { cn } from "@/lib/utils";

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={resetMeasurementConsent}
      className={cn(
        "min-h-11 rounded-[var(--ds-radius-sm)] text-left underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-focus)]",
        className,
      )}
    >
      Cookie settings
    </button>
  );
}
