// Compares the .env.local Google Maps key with GCP project keys without printing either.
// Prints: match yes/no per project key, and which Maps services are enabled.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

const GCLOUD = "C:\\Users\\Tamia\\AppData\\Local\\Google\\google-cloud-sdk\\bin\\gcloud.cmd";
const PROJECT = "luxury-vehicle-booking";
const hash = (s) => createHash("sha256").update(s).digest("hex").slice(0, 12);

const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const key = env.match(/^\s*NEXT_PUBLIC_GOOGLE_MAPS_API_KEY\s*=\s*(.+?)\s*$/m)?.[1] ?? "";
if (!key) { console.error("No key in .env.local"); process.exit(1); }

const gcloud = (args) =>
  execFileSync(GCLOUD, args, { encoding: "utf8", shell: true, stdio: ["ignore", "pipe", "ignore"] });

const keys = JSON.parse(gcloud(["alpha", "services", "api-keys", "list", "--project", PROJECT, "--format=json(uid,displayName)"]));
let matched = false;
for (const k of keys) {
  const remote = gcloud(["alpha", "services", "api-keys", "get-key-string", k.uid, "--project", PROJECT, "--format=value(keyString)"]).trim();
  const same = remote === key;
  matched ||= same;
  console.log(`${same ? "MATCH" : "no match"}  "${k.displayName}" (uid ${k.uid.slice(0, 8)}…, hash ${hash(remote)})`);
}
console.log(`\n.env.local key hash: ${hash(key)}`);
console.log(matched ? "→ The .env.local key BELONGS to this project." : "→ The .env.local key does NOT belong to any key in this project.");

console.log("\nEnabled Maps services:");
const all = gcloud(["services", "list", "--enabled", "--project", PROJECT, "--format=value(name)"]);
const wanted = ["geocoding-backend", "directions-backend", "places-backend", "maps-backend", "routes"];
const found = all.split(/\r?\n/).filter((s) => wanted.some((w) => s.includes(w)));
console.log(found.length ? found.join("\n") : "(none of the required Maps services are enabled)");
