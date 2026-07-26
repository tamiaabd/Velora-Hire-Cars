// Slices the 24-vehicle fleet grid mockup into individual vehicle card images.
// Expects the grid image saved as assets/fleet-grid.png (or .jpg) — 6 columns x 4 rows.
// Each tile is cropped to its photo area (dropping the tile's text labels) so cards
// can render clean vehicle photos with HTML text on top.
// Source master is never modified. Re-runnable.
import { promises as fs } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "assets");
const OUT_DIR = path.join(ROOT, "public", "images", "fleet");

const COLUMNS = 6;
const ROWS = 4;

// Order matches the grid left-to-right, top-to-bottom (1..24).
const vehicles = [
  "01-lexus-es-300h", "02-genesis-g80", "03-genesis-g90", "04-hyundai-palisade",
  "05-kia-carnival", "06-mercedes-benz-e-class", "07-mercedes-benz-s-class", "08-mercedes-benz-v-class",
  "09-bmw-5-series", "10-bmw-7-series", "11-bmw-x7", "12-mercedes-benz-gls",
  "13-audi-a6", "14-audi-a8", "15-audi-q8", "16-range-rover-sport",
  "17-range-rover-autobiography", "18-porsche-panamera", "19-porsche-cayenne", "20-maserati-quattroporte",
  "21-bentley-flying-spur", "22-bentley-bentayga", "23-rolls-royce-ghost", "24-rolls-royce-cullinan",
];

// Crop window inside each tile, as fractions of tile height: keeps the car photo,
// drops the header text (name) and footer text (passengers/luggage).
const PHOTO_TOP = 0.30;
const PHOTO_BOTTOM = 0.78;

async function findSource() {
  for (const ext of ["png", "jpg", "jpeg", "webp"]) {
    const candidate = path.join(SRC, `fleet-grid.${ext}`);
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // try next extension
    }
  }
  return null;
}

async function run() {
  const srcPath = await findSource();
  if (!srcPath) {
    console.log("assets/fleet-grid.(png|jpg) not found — save the fleet grid mockup into assets/ and re-run.");
    process.exit(1);
  }

  await fs.mkdir(OUT_DIR, { recursive: true });

  const meta = await sharp(srcPath, { failOn: "none" }).metadata();
  const tileW = Math.floor(meta.width / COLUMNS);
  const tileH = Math.floor(meta.height / ROWS);

  for (let i = 0; i < vehicles.length; i++) {
    const col = i % COLUMNS;
    const row = Math.floor(i / COLUMNS);
    const left = col * tileW;
    const top = row * tileH + Math.floor(tileH * PHOTO_TOP);
    const height = Math.floor(tileH * (PHOTO_BOTTOM - PHOTO_TOP));

    const outPath = path.join(OUT_DIR, `${vehicles[i]}.webp`);
    await sharp(srcPath, { failOn: "none" })
      .extract({ left, top, width: tileW, height })
      .resize({ width: 800, withoutEnlargement: true })
      .webp({ quality: 80, effort: 4, smartSubsample: true })
      .toFile(outPath);
  }

  console.log(`Sliced ${vehicles.length} vehicle images (${tileW}x${Math.floor(tileH * (PHOTO_BOTTOM - PHOTO_TOP))} each) into public/images/fleet/`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
