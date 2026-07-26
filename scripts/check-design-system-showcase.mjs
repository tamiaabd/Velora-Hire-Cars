import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const outputRoot = fileURLToPath(new URL("../out/", import.meta.url));
const devRoutePath = join(outputRoot, "dev", "design-system.html");

// Strings that only exist inside the development gallery. If any ship to the
// production export, the showcase has leaked.
const forbiddenMarkers = [
  "Silver Horizon design system",
  "An inert gallery of public components",
  "showcase-email-error",
];

// In production the dev route must resolve to Next's not-found boundary, so its
// exported HTML must carry one of these 404 markers.
const notFoundMarkers = ["NEXT_HTTP_ERROR_FALLBACK;404", "This page could not be found"];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(path)));
    else if (/\.(?:html|txt|js)$/.test(entry.name)) files.push(path);
  }
  return files;
}

await stat(outputRoot);

const files = await walk(outputRoot);
for (const file of files) {
  const content = await readFile(file, "utf8");
  const marker = forbiddenMarkers.find((value) => content.includes(value));
  if (marker) throw new Error(`Development design-system content shipped in ${file}: ${marker}`);
}

let devRoute;
try {
  devRoute = await readFile(devRoutePath, "utf8");
} catch {
  throw new Error(`Development design-system route was not exported to ${devRoutePath}.`);
}
if (!notFoundMarkers.some((value) => devRoute.includes(value))) {
  throw new Error(
    `Development design-system route did not resolve to a 404 in the production export: ${devRoutePath}`,
  );
}

process.stdout.write("Verified that development design-system gallery content is absent from the production export.\n");
