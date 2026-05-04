import { mkdir, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire as crq } from "node:module";

const PUPPETEER_DIR = "C:/Users/Nomi/AppData/Local/Temp/puppeteer-test";
const require = crq(pathToFileURL(PUPPETEER_DIR + "/package.json").href);
const puppeteer = require("puppeteer");

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)));
const OUT_DIR = join(ROOT, "temporary screenshots");
if (!existsSync(OUT_DIR)) await mkdir(OUT_DIR, { recursive: true });

const url = process.argv[2] || "http://localhost:3000";
const label = process.argv[3] || "";

const files = (await readdir(OUT_DIR)).filter(f => /^screenshot-\d+/.test(f));
const nextN = files.reduce((m, f) => Math.max(m, parseInt(f.match(/^screenshot-(\d+)/)[1], 10)), 0) + 1;
const filename = `screenshot-${nextN}${label ? "-" + label : ""}.png`;
const outPath = join(OUT_DIR, filename);

const browser = await puppeteer.launch({
  headless: "new",
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
await new Promise(r => setTimeout(r, 1200));
const fullPage = process.env.SHOT_MODE !== "viewport";
const scrollY = parseInt(process.env.SHOT_Y || "0", 10);
if (scrollY > 0) await page.evaluate(y => window.scrollTo(0, y), scrollY);
await new Promise(r => setTimeout(r, 250));
await page.screenshot({ path: outPath, fullPage });
await browser.close();

console.log(`saved: ${outPath}`);
