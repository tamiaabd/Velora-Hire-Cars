// Asset optimizer for the Luxe Drive homepage redesign.
// Reads masters from /assets, writes optimized WebP to /public/images.
// Source masters are never modified. Re-runnable.
import { promises as fs } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "assets");
const OUT_BASE = path.join(ROOT, "public", "images");

const QUALITY_PHOTO = 78;

const jobs = [
  // Hero — chauffeur scene (no taxi signage), desktop wide + mobile portrait
  { src: "hero-chauffeur.jpg", out: "home/hero-luxe-desktop.webp", width: 2400, format: "webp" },
  { src: "ChatGPT Image Jul 23, 2026, 05_08_21 PM.png", out: "home/hero-luxe-mobile.webp", width: 1080, height: 1440, fit: "cover", format: "webp" },
  // Assistance bar — black sedan at hotel entrance
  { src: "ChatGPT Image Jul 23, 2026, 05_08_46 PM.png", out: "home/assistance-car.webp", width: 800, height: 600, fit: "cover", format: "webp" },

  // Services (8 cards) — best available master per service; flagged for replacement:
  // wedding/wine/golf currently reuse generic chauffeur/Sydney imagery.
  { src: "luxe-airport-master.png", out: "services/luxe-airport.webp", width: 1200, height: 800, fit: "cover", format: "webp" },
  { src: "ChatGPT Image Jul 23, 2026, 05_08_46 PM.png", out: "services/luxe-corporate.webp", width: 1200, height: 800, fit: "cover", format: "webp" },
  { src: "ChatGPT Image Jul 23, 2026, 05_08_21 PM.png", out: "services/luxe-wedding.webp", width: 1200, height: 800, fit: "cover", position: "attention", format: "webp" },
  { src: "ABOUT-01.png", out: "services/luxe-event.webp", width: 1200, height: 800, fit: "cover", format: "webp" },
  { src: "ChatGPT Image Jul 23, 2026, 05_08_43 PM.png", out: "services/luxe-cruise.webp", width: 1200, height: 800, fit: "cover", format: "webp" },
  { src: "ChatGPT Image Jul 23, 2026, 05_08_38 PM.png", out: "services/luxe-wine.webp", width: 1200, height: 800, fit: "cover", format: "webp" },
  { src: "luxe-golf-master.png", out: "services/luxe-golf.webp", width: 1200, height: 800, fit: "cover", format: "webp" },
  { src: "AIR-01.png", out: "services/luxe-long-distance.webp", width: 1200, height: 800, fit: "cover", format: "webp" },

  // Featured fleet carousel placeholders (until the 24-car grid is sliced).
  { src: "ChatGPT Image Jul 23, 2026, 05_08_46 PM.png", out: "fleet/featured-s-class.webp", width: 1000, height: 700, fit: "cover", format: "webp" },
  { src: "ChatGPT Image Jul 23, 2026, 05_08_34 PM.png", out: "fleet/featured-7-series.webp", width: 1000, height: 700, fit: "cover", format: "webp" },
  { src: "ChatGPT Image Jul 23, 2026, 05_08_43 PM.png", out: "fleet/featured-v-class.webp", width: 1000, height: 700, fit: "cover", format: "webp" },
  { src: "gen-fleet-luxury-suv.png", out: "fleet/featured-luxury-suv.webp", width: 1000, height: 700, fit: "cover", format: "webp" },
  { src: "gen-fleet-executive-sedan.png", out: "fleet/featured-executive-sedan.webp", width: 1000, height: 700, fit: "cover", format: "webp" },
];

async function ensureDir(rel) {
  const full = path.join(OUT_BASE, path.dirname(rel));
  await fs.mkdir(full, { recursive: true });
}

async function run() {
  const report = [];
  for (const job of jobs) {
    const srcPath = path.join(SRC, job.src);
    const outPath = path.join(OUT_BASE, job.out);
    await ensureDir(job.out);

    let pipeline = sharp(srcPath, { failOn: "none" }).rotate();
    const resizeOpts = { width: job.width, withoutEnlargement: true };
    if (job.height) {
      resizeOpts.height = job.height;
      resizeOpts.fit = job.fit || "cover";
      if (job.position) resizeOpts.position = job.position;
    }
    pipeline = pipeline.resize(resizeOpts).webp({ quality: QUALITY_PHOTO, effort: 4, smartSubsample: true });

    await pipeline.toFile(outPath);

    const outStat = await fs.stat(outPath);
    const meta = await sharp(outPath).metadata();
    report.push({ out: job.out, dims: `${meta.width}x${meta.height}`, outKB: Math.round(outStat.size / 1024) });
  }

  console.log("\n=== Luxe asset optimization report ===");
  for (const r of report) {
    console.log(`${r.out.padEnd(36)} ${String(r.dims).padEnd(12)} ${String(r.outKB).padStart(4)}KB`);
  }
  console.log("\nDone.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
