// One-shot asset optimizer for the Northern Silver Vehicle redesign.
// Reads PNG masters from /assets, writes optimized WebP/JPEG to /public/images.
// Source masters are never modified. Re-runnable.
import { promises as fs } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "assets");
const OUT_BASE = path.join(ROOT, "public", "images");

// Each job: source filename, output rel path, target width (px) for the long edge,
// dimensions hint for height (optional exact crop), format, quality.
const QUALITY_PHOTO = 78; // web-ready photographic WebP
const QUALITY_JPEG = 82;

const jobs = [
  // Home
  { src: "hero-chauffeur.jpg", out: "home/hero-desktop.webp", width: 2400, format: "webp" },
  { src: "ChatGPT Image Jul 23, 2026, 05_08_21 PM.png", out: "home/hero-mobile.webp", width: 1080, height: 1440, fit: "cover", format: "webp" },
  { src: "AIR-01.png", out: "home/airport-feature.webp", width: 1800, format: "webp" },
  // Services
  { src: "AIR-01.png", out: "services/airport.webp", width: 1200, height: 800, fit: "cover", format: "webp" },
  { src: "ChatGPT Image Jul 23, 2026, 05_08_46 PM.png", out: "services/local.webp", width: 1200, height: 800, fit: "cover", format: "webp" },
  { src: "ChatGPT Image Jul 23, 2026, 05_08_26 PM.png", out: "services/accessible.webp", width: 1200, height: 800, fit: "cover", position: "attention", format: "webp" },
  { src: "ChatGPT Image Jul 23, 2026, 05_08_43 PM.png", out: "services/corporate.webp", width: 1200, height: 800, fit: "cover", format: "webp" },
  { src: "ChatGPT Image Jul 23, 2026, 05_09_02 PM.png", out: "services/wheelchair.webp", width: 1200, height: 800, fit: "cover", format: "webp" },
  // About
  { src: "ABOUT-01.png", out: "about/about-sydney.webp", width: 1600, format: "webp" },
  { src: "ChatGPT Image Jul 23, 2026, 05_08_38 PM.png", out: "about/about-sydney-night.webp", width: 1600, format: "webp" },
  // Open Graph (JPEG)
  { src: "OG-01.png", out: "og-share.jpg", width: 1200, height: 630, fit: "cover", format: "jpeg" },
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

    let pipeline = sharp(srcPath, { failOn: "none" }).rotate(); // honor EXIF orientation
    const resizeOpts = { width: job.width };
    if (job.height) {
      resizeOpts.height = job.height;
      resizeOpts.fit = job.fit || "cover";
      if (job.position) resizeOpts.position = job.position;
      resizeOpts.withoutEnlargement = true;
    } else {
      resizeOpts.withoutEnlargement = true;
    }
    pipeline = pipeline.resize(resizeOpts);

    if (job.format === "webp") {
      pipeline = pipeline.webp({ quality: QUALITY_PHOTO, effort: 4, smartSubsample: true });
    } else {
      pipeline = pipeline.jpeg({ quality: QUALITY_JPEG, mozjpeg: true, progressive: true });
    }

    await pipeline.toFile(outPath);

    const inStat = await fs.stat(srcPath);
    const outStat = await fs.stat(outPath);
    const meta = await sharp(outPath).metadata();
    report.push({
      out: job.out,
      dims: `${meta.width}x${meta.height}`,
      inKB: Math.round(inStat.size / 1024),
      outKB: Math.round(outStat.size / 1024),
      format: meta.format,
    });
  }

  console.log("\n=== Asset optimization report ===");
  for (const r of report) {
    const pct = Math.round((1 - r.outKB / r.inKB) * 100);
    console.log(
      `${r.out.padEnd(34)} ${String(r.dims).padEnd(12)} ${r.format.padEnd(5)} ${String(r.inKB).padStart(5)}KB -> ${String(r.outKB).padStart(4)}KB  (-${pct}%)`,
    );
  }
  console.log("\nDone.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
