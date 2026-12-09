// Verifies the running dev server serves client JS containing the SAME Google Maps
// key as .env.local (i.e. it picked up the env change). Prints counts, never the key.
import { readFileSync } from "node:fs";

const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const key = env.match(/^\s*NEXT_PUBLIC_GOOGLE_MAPS_API_KEY\s*=\s*(.+?)\s*$/m)?.[1] ?? "";
if (!key) { console.error("No key in .env.local"); process.exit(1); }

const html = await (await fetch("http://localhost:3000/booking")).text();
const chunks = [...html.matchAll(/src="(\/_next\/static\/chunks\/[^"]+\.js)"/g)].map((m) => m[1]);
console.log(`Page returned ${html.length} bytes, ${chunks.length} JS chunks referenced.`);

let found = 0;
for (const c of chunks) {
  const js = await (await fetch(`http://localhost:3000${c}`)).text();
  if (js.includes(key)) found++;
  if (js.includes("NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=NEXT_PUBLIC")) {
    console.log("FAIL: a chunk contains the old DOUBLED key — server is serving stale env. Restart it.");
    process.exit(1);
  }
}
console.log(found > 0
  ? `PASS: ${found} chunk(s) contain the current key — the dev server picked up the new .env.local.`
  : "Key not found in initial chunks (may live in a lazily-loaded chunk; test the booking page in the browser).");
