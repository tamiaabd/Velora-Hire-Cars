"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/design-system/primitives/button";
import {
  MEASUREMENT_CONSENT_CHANGE_EVENT,
  getMeasurementConsentSnapshot,
  setMeasurementConsent,
} from "@/lib/google-ads";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(MEASUREMENT_CONSENT_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(MEASUREMENT_CONSENT_CHANGE_EVENT, callback);
  };
}

export function ConsentBanner() {
  const consent = useSyncExternalStore(subscribe, getMeasurementConsentSnapshot, () => "pending");
  const [managing, setManaging] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);

  if (consent !== "none") return null;

  function choose(nextAnalytics: boolean, nextAdvertising: boolean) {
    setMeasurementConsent(nextAnalytics, nextAdvertising);
  }

  function handleAnalyticsChange(enabled: boolean) {
    setAnalytics(enabled);
    if (!enabled) setAdvertising(false);
  }

  function handleAdvertisingChange(enabled: boolean) {
    setAdvertising(enabled);
    if (enabled) setAnalytics(true);
  }

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="measurement-consent-title"
      className="fixed inset-x-0 bottom-0 z-[var(--ds-z-toast)] border-t border-[var(--ds-color-border)] bg-[var(--ds-color-surface-raised)]/98 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 text-[var(--ds-color-foreground)] shadow-[var(--ds-shadow-lg)] backdrop-blur sm:px-6"
    >
      <div className="mx-auto max-w-4xl">
        <h2 id="measurement-consent-title" className="font-semibold text-[var(--ds-color-foreground)]">
          Your privacy choices
        </h2>
        <p className="mt-1 text-sm leading-6 text-[var(--ds-color-foreground-muted)]">
          Necessary storage keeps booking features working. With your permission, we also use
          privacy-limited website analytics and Google advertising measurement. Rejecting optional
          measurement does not affect booking. Google Advanced Consent Mode may send limited
          cookieless signals while advertising storage is denied. Read our{" "}
          <Link href="/cookie-policy" className="font-semibold text-[var(--ds-color-accent)] underline underline-offset-4">
            Cookie policy
          </Link>{" "}
          and{" "}
          <Link href="/privacy-policy" className="font-semibold text-[var(--ds-color-accent)] underline underline-offset-4">
            Privacy policy
          </Link>
          .
        </p>

        {managing && (
          <div className="mt-4 grid gap-3 rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-canvas-subtle)] p-4 sm:grid-cols-3">
            <ConsentChoice label="Necessary" description="Booking, security, and saved choices." checked disabled onChange={() => {}} />
            <ConsentChoice
              label="Website analytics"
              description="Pseudonymous visits and booking-funnel activity for 90 days."
              checked={analytics}
              onChange={handleAnalyticsChange}
            />
            <ConsentChoice
              label="Advertising measurement"
              description="Google Ads measurement. This also enables website analytics."
              checked={advertising}
              onChange={handleAdvertisingChange}
            />
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2 sm:justify-end">
          <Button type="button" variant="outline" onClick={() => choose(false, false)}>
            Reject optional
          </Button>
          <Button
            onClick={() => setManaging((value) => !value)}
            aria-expanded={managing}
            variant="quiet"
          >
            {managing ? "Hide choices" : "Manage choices"}
          </Button>
          {managing && (
            <Button type="button" onClick={() => choose(analytics, advertising)}>
              Save choices
            </Button>
          )}
          <Button type="button" onClick={() => choose(true, true)}>
            Accept all
          </Button>
        </div>
      </div>
    </div>
  );
}

interface ConsentChoiceProps {
  checked: boolean;
  description: string;
  disabled?: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}

function ConsentChoice({ checked, description, disabled = false, label, onChange }: ConsentChoiceProps) {
  return (
    <label className="flex min-h-24 gap-3 rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface)] p-3">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-5 w-5 accent-[var(--ds-color-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-focus)]"
      />
      <span>
        <span className="block text-sm font-semibold text-[var(--ds-color-foreground)]">{label}</span>
        <span className="mt-1 block text-xs leading-5 text-[var(--ds-color-foreground-muted)]">{description}</span>
      </span>
    </label>
  );
}
