"use client";

const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID?.trim() || "";
const CONTACT_CONVERSION_ID =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_CONTACT_CONVERSION_ID?.trim() || "";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const LEGACY_CONSENT_STORAGE_KEY = "nst-ad-consent";
const CONSENT_STORAGE_KEY = "nst-measurement-consent-v2";
const ANALYTICS_SESSION_STORAGE_KEY = "nst-analytics-session-v2";
const ANALYTICS_QUEUE_STORAGE_KEY = "nst-analytics-queue-v2";
export const MEASUREMENT_CONSENT_CHANGE_EVENT = "nst-measurement-consent-change";
export const AD_CONSENT_CHANGE_EVENT = MEASUREMENT_CONSENT_CHANGE_EVENT;

export interface MeasurementConsent {
  version: 2;
  analytics: boolean;
  advertising: boolean;
  updatedAt: string;
}

let adsLoadPromise: Promise<void> | null = null;
let adsConfigured = false;
let consentDefaultsSet = false;

function clearFirstPartyAnalyticsStorage() {
  try {
    window.sessionStorage.removeItem(ANALYTICS_SESSION_STORAGE_KEY);
    window.sessionStorage.removeItem(ANALYTICS_QUEUE_STORAGE_KEY);
  } catch {
    // The consent state still blocks collection when session storage is unavailable.
  }
}

export function getStoredMeasurementConsent(): MeasurementConsent | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const stored = JSON.parse(window.localStorage.getItem(CONSENT_STORAGE_KEY) ?? "null") as Partial<MeasurementConsent> | null;
    return stored?.version === 2 &&
      typeof stored.analytics === "boolean" &&
      typeof stored.advertising === "boolean" &&
      typeof stored.updatedAt === "string"
      ? {
          version: 2,
          analytics: stored.analytics,
          advertising: stored.analytics && stored.advertising,
          updatedAt: stored.updatedAt,
        }
      : null;
  } catch {
    return null;
  }

}

export function getMeasurementConsentSnapshot() {
  const consent = getStoredMeasurementConsent();
  if (!consent) return "none";
  if (consent.advertising) return "all";
  if (consent.analytics) return "analytics";
  return "denied";
}

export function getGoogleConsentSettings(
  consent: Pick<MeasurementConsent, "analytics" | "advertising">,
) {
  const analyticsChoice = consent.analytics ? "granted" : "denied";
  const advertisingChoice = consent.analytics && consent.advertising ? "granted" : "denied";
  return {
    analytics_storage: analyticsChoice,
    ad_storage: advertisingChoice,
    ad_user_data: advertisingChoice,
    ad_personalization: advertisingChoice,
  } as const;
}

function updateConsent(consent: Pick<MeasurementConsent, "analytics" | "advertising">) {
  window.gtag?.("consent", "update", getGoogleConsentSettings(consent));
}

function initializeGtagQueue() {
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };

  if (!consentDefaultsSet) {
    // Consent Mode v2: default everything to denied until the visitor accepts in the banner.
    window.gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "denied",
      wait_for_update: 500,
    });
    consentDefaultsSet = true;

    const stored = getStoredMeasurementConsent();
    if (stored) {
      updateConsent(stored);
    }
  }

  if (GOOGLE_ADS_ID && !adsConfigured) {
    window.gtag("js", new Date());
    window.gtag("config", GOOGLE_ADS_ID);
    adsConfigured = true;
  }
}

export function setMeasurementConsent(analytics: boolean, advertising: boolean) {
  if (typeof window === "undefined") {
    return;
  }

  const consent: MeasurementConsent = {
    version: 2,
    analytics,
    advertising: analytics && advertising,
    updatedAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(consent));
    window.localStorage.removeItem(LEGACY_CONSENT_STORAGE_KEY);
  } catch {
    // Ignore storage errors (e.g. private mode); consent still applies for this session.
  }

  if (!consent.analytics) clearFirstPartyAnalyticsStorage();

  initializeGtagQueue();
  updateConsent(consent);
  window.dispatchEvent(new Event(MEASUREMENT_CONSENT_CHANGE_EVENT));
}

export function resetMeasurementConsent() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(CONSENT_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_CONSENT_STORAGE_KEY);
  } catch {
    // The banner can still be reopened for this page even if storage is unavailable.
  }

  clearFirstPartyAnalyticsStorage();
  updateConsent({ analytics: false, advertising: false });
  window.dispatchEvent(new Event(MEASUREMENT_CONSENT_CHANGE_EVENT));
}

export const resetAdConsent = resetMeasurementConsent;

export function ensureGoogleAdsLoaded() {
  if (typeof window === "undefined") {
    return Promise.resolve();
  }

  initializeGtagQueue();

  if (!GOOGLE_ADS_ID) {
    return Promise.resolve();
  }

  if (adsLoadPromise) {
    return adsLoadPromise;
  }

  const existingScript = document.querySelector<HTMLScriptElement>(
    `script[src*="googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}"]`,
  );

  if (existingScript) {
    adsLoadPromise = Promise.resolve();
    return adsLoadPromise;
  }

  adsLoadPromise = new Promise<void>((resolve) => {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`;
    script.onload = () => resolve();
    script.onerror = () => resolve();
    document.head.appendChild(script);
  });

  return adsLoadPromise;
}

export function trackContactConversion() {
  if (typeof window === "undefined" || !CONTACT_CONVERSION_ID) {
    return;
  }

  void ensureGoogleAdsLoaded();

  window.gtag?.("event", "conversion", {
    send_to: CONTACT_CONVERSION_ID,
  });
}
