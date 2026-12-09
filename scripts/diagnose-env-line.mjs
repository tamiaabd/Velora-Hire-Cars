// Prints the NEXT_PUBLIC_GOOGLE_MAPS_API_KEY line from .env.local with anything
// after the last '=' masked, to diagnose malformed syntax without exposing the key.
import { readFileSync } from "node:fs";

const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const lines = env.split(/\r?\n/);
lines.forEach((line, i) => {
  if (!line.includes("GOOGLE_MAPS")) return;
  const lastEq = line.lastIndexOf("=");
  const before = line.slice(0, lastEq + 1);
  const after = line.slice(lastEq + 1);
  console.log(`line ${i + 1}: ${JSON.stringify(before)}<${after.length} chars masked, starts "${after.slice(0, 4)}…">`);
});
