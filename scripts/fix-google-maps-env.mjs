// Repairs a doubled assignment in .env.local:
//   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIza...
// -> NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIza...
// Does not print the key.
import { readFileSync, writeFileSync } from "node:fs";

const path = new URL("../.env.local", import.meta.url);
const env = readFileSync(path, "utf8");

const doubled = env.match(/^(\s*NEXT_PUBLIC_GOOGLE_MAPS_API_KEY\s*=)\s*NEXT_PUBLIC_GOOGLE_MAPS_API_KEY\s*=\s*(.+?)\s*$/m);
if (!doubled) {
  console.log("No doubled assignment found — nothing to fix.");
  process.exit(0);
}

const fixed = env.replace(doubled[0], `${doubled[1]}${doubled[2]}`);
writeFileSync(path, fixed);
console.log(`Fixed: removed the duplicated variable name. Value now ${doubled[2].length} chars (expected 39).`);
