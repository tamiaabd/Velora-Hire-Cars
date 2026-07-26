// One-off: convert generated fleet masters (assets/gen-fleet-*.png) to the
// production featured-fleet WebP slots, matching optimize-luxe-assets.mjs settings.
import sharp from "sharp";

const jobs = [
  ["assets/gen-fleet-luxury-suv.png", "public/images/fleet/featured-luxury-suv.webp"],
  ["assets/gen-fleet-executive-sedan.png", "public/images/fleet/featured-executive-sedan.webp"],
];

for (const [src, out] of jobs) {
  await sharp(src, { failOn: "none" })
    .rotate()
    .resize({ width: 1000, height: 700, fit: "cover" })
    .webp({ quality: 78, effort: 4, smartSubsample: true })
    .toFile(out);
  const meta = await sharp(out).metadata();
  console.log(`${out}  ${meta.width}x${meta.height}`);
}
