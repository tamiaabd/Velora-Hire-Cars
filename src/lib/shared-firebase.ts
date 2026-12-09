import { getApps, initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";

const name = "shared-bookings";
const config = {
  apiKey: process.env.NEXT_PUBLIC_SHARED_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_SHARED_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_SHARED_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_SHARED_FIREBASE_APP_ID,
};

function getSharedApp() {
  const existing = getApps().find((app) => app.name === name);
  if (existing) return existing;
  if (!config.apiKey || !config.projectId || !config.appId) {
    throw new Error("Online booking is temporarily unavailable. Please contact dispatch.");
  }

  const app = initializeApp(config, name);
  const siteKey = process.env.NEXT_PUBLIC_SHARED_FIREBASE_APP_CHECK_SITE_KEY;
  if (siteKey && typeof window !== "undefined") {
    initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(siteKey),
      isTokenAutoRefreshEnabled: true,
    });
  }
  return app;
}

export function getSharedDb() {
  return getFirestore(getSharedApp());
}

export function getSharedFunctions() {
  return getFunctions(getSharedApp(), process.env.NEXT_PUBLIC_SHARED_FIREBASE_FUNCTIONS_REGION || "us-central1");
}
