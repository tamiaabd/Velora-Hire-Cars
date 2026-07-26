// Convert the 24 generated fleet masters (assets/fleet-gen/NN-slug.png) to the
// production WebP slots in public/images/fleet/, matching the 16:10 tile aspect
// (fleet-tile-image.tsx renders 800x500) and optimize-luxe-assets.mjs settings.
import { readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC_DIR = "assets/fleet-gen";
const OUT_DIR = "public/images/fleet";

const files = (await readdir(SRC_DIR)).filter((f) => f.endsWith(".png")).sort();
if (files.length === 0) {
  console.error("no PNGs in " + SRC_DIR);
  process.exit(1);
}

for (const file of files) {
  const src = path.join(SRC_DIR, file);
  const out = path.join(OUT_DIR, file.replace(/\.png$/, ".webp"));
  await sharp(src, { failOn: "none" })
    .rotate()
    .resize({ width: 800, height: 500, fit: "cover" })
    .webp({ quality: 78, effort: 4, smartSubsample: true })
    .toFile(out);
  const meta = await sharp(out).metadata();
  console.log(`${out}  ${meta.width}x${meta.height}`);
}
console.log(`converted ${files.length} files`);
