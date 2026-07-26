// Checks the Google Maps API key from .env.local against the APIs the app needs.
// Never prints the key — only pass/fail status per API.
import { readFileSync } from "node:fs";

const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const match = env.match(/^\s*NEXT_PUBLIC_GOOGLE_MAPS_API_KEY\s*=\s*(.+?)\s*$/m);
if (!match) {
  console.error("FAIL: NEXT_PUBLIC_GOOGLE_MAPS_API_KEY not found in .env.local");
  process.exit(1);
}
let key = match[1];
if (key.includes("your_google_maps_key_here")) {
  console.error("FAIL: key is still the placeholder value");
  process.exit(1);
}
// Guard against a doubled assignment (VAR=VAR=AIza...) — a common paste error.
if (key.includes("=")) {
  console.log("WARN: value contains '=' — the assignment looks doubled (VAR=VAR=key). Using the part after the last '='.");
  key = key.split("=").pop();
}
console.log(`Key present (length ${key.length}, starts "${key.slice(0, 4)}…"). Testing APIs:\n`);

const checks = [
  {
    name: "Geocoding API",
    url: `https://maps.googleapis.com/maps/api/geocode/json?address=Sydney%20Opera%20House&key=${key}`,
    expect: (j) => j.status,
  },
  {
    name: "Directions API",
    url: `https://maps.googleapis.com/maps/api/directions/json?origin=Sydney%20CBD&destination=Parramatta&key=${key}`,
    expect: (j) => j.status,
  },
  {
    name: "Places API (Autocomplete)",
    url: `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=Sydne&key=${key}`,
    expect: (j) => j.status,
  },
];

let failed = false;
for (const c of checks) {
  try {
    const res = await fetch(c.url);
    const j = await res.json();
    const status = c.expect(j);
    const ok = status === "OK" || status === "ZERO_RESULTS";
    if (!ok) failed = true;
    console.log(`${ok ? "PASS" : "FAIL"}  ${c.name}: ${status}${j.error_message ? ` — ${j.error_message}` : ""}`);
  } catch (err) {
    failed = true;
    console.log(`FAIL  ${c.name}: network error — ${err.message}`);
  }
}

// Maps JavaScript API: fetch the loader script; invalid keys still return 200,
// but Google serves an error payload containing 'Google Maps JavaScript API error'.
try {
  const res = await fetch(`https://maps.googleapis.com/maps/api/js?key=${key}&v=weekly`);
  const body = await res.text();
  const bad = body.includes("ApiNotActivatedMapError") || body.includes("InvalidKeyMapError") || body.includes("RefererNotAllowedMapError");
  // The plain loader never embeds key errors (they surface at runtime), so also check HTTP status.
  console.log(`${res.ok && !bad ? "PASS" : "WARN"}  Maps JavaScript API: HTTP ${res.status} (referrer-restricted keys are validated in the browser, not here)`);
} catch (err) {
  console.log(`FAIL  Maps JavaScript API: network error — ${err.message}`);
  failed = true;
}

process.exit(failed ? 1 : 0);
