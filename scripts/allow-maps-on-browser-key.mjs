// Adds the four required Maps services to the Firebase browser key's API targets,
// preserving the existing Firebase targets. Prints service names only — no key material.
import { execFileSync } from "node:child_process";

const GCLOUD = "C:\\Users\\Tamia\\AppData\\Local\\Google\\google-cloud-sdk\\bin\\gcloud.cmd";
const PROJECT = "luxury-vehicle-booking";
const UID = "a52298be-3fe4-4e2d-bcd8-2ca0465fbbc5";
const MAPS = [
  "maps-backend.googleapis.com",
  "geocoding-backend.googleapis.com",
  "directions-backend.googleapis.com",
  "places-backend.googleapis.com",
];

const gcloud = (args) =>
  execFileSync(GCLOUD, args, { encoding: "utf8", shell: true, stdio: ["ignore", "pipe", "ignore"] });

const current = gcloud(["alpha", "services", "api-keys", "describe", UID, "--project", PROJECT, "--format=json(restrictions.apiTargets)"]);
const existing = (JSON.parse(current).restrictions?.apiTargets ?? []).map((t) => t.service);
const merged = [...new Set([...existing, ...MAPS])];
console.log(`Existing targets: ${existing.length} → merged: ${merged.length} (added: ${MAPS.filter((m) => !existing.includes(m)).join(", ") || "none"})`);

const args = ["alpha", "services", "api-keys", "update", UID, "--project", PROJECT, ...merged.map((s) => `--api-target=service=${s}`)];
console.log(gcloud(args).trim().split("\n").slice(0, 3).join("\n") || "Update succeeded.");
