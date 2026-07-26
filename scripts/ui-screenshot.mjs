// Dev tool: serve the static export (out/) and screenshot key pages with the
// system Chrome via puppeteer-core. Output goes to .qa-runtime/screenshots/.
// Usage: node scripts/ui-screenshot.mjs
import http from "node:http";
import { promises as fs } from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "out");
const SHOTS = path.join(ROOT, ".qa-runtime", "screenshots");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 4815;

const MIME = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".svg": "image/svg+xml", ".json": "application/json", ".txt": "text/plain",
  ".woff2": "font/woff2", ".ico": "image/x-icon",
};

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      try {
        let urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
        let file = path.join(OUT, urlPath);
        let stat = await fs.stat(file).catch(() => null);
        if (stat?.isDirectory()) {
          file = path.join(file, "index.html");
          stat = await fs.stat(file).catch(() => null);
        }
        if (!stat) {
          // Next export style: /fleet -> /fleet.html
          const htmlVariant = path.join(OUT, `${urlPath}.html`);
          stat = await fs.stat(htmlVariant).catch(() => null);
          if (stat) file = htmlVariant;
        }
        if (!stat) {
          res.writeHead(404);
          res.end("not found");
          return;
        }
        const data = await fs.readFile(file);
        res.writeHead(200, { "content-type": MIME[path.extname(file)] || "application/octet-stream" });
        res.end(data);
      } catch {
        res.writeHead(404);
        res.end("not found");
      }
    });
    server.listen(PORT, () => resolve(server));
  });
}

const pages = [
  { url: "/", name: "home-desktop", width: 1440, height: 900, full: true },
  { url: "/", name: "home-mobile", width: 390, height: 844, full: true },
  { url: "/fleet", name: "fleet-desktop", width: 1440, height: 900, full: true },
  { url: "/fleet", name: "fleet-mobile", width: 390, height: 844, full: false },
];

const server = await serve();
await fs.mkdir(SHOTS, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  for (const p of pages) {
    const page = await browser.newPage();
    await page.setViewport({ width: p.width, height: p.height, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${PORT}${p.url}`, { waitUntil: "networkidle0", timeout: 60000 });
    // Scroll through the page so lazy-loaded images below the fold load.
    await page.evaluate(async () => {
      await new Promise((resolve) => {
        let y = 0;
        const timer = setInterval(() => {
          y += 600;
          window.scrollTo(0, y);
          if (y >= document.body.scrollHeight) {
            clearInterval(timer);
            window.scrollTo(0, 0);
            resolve();
          }
        }, 120);
      });
    });
    await new Promise((r) => setTimeout(r, 1500)); // let fonts/images settle
    await page.screenshot({ path: path.join(SHOTS, `${p.name}.png`), fullPage: p.full });
    console.log(`saved ${p.name}.png`);
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log("done");
