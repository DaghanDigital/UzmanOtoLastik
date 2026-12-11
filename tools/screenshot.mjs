// Siteyi yerel sunucuda açar; masaüstü ve mobil ekran görüntüleri alır,
// konsol hatalarını ve yatay taşmayı kontrol eder. CI'da çalışır.
import { chromium, devices } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.cwd());
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".xml": "application/xml", ".txt": "text/plain" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end("yok"); }
  res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
}).listen(4173);

fs.mkdirSync("shots", { recursive: true });
const browser = await chromium.launch();
const problems = [];

async function shoot(name, ctxOpts, actions = async () => {}) {
  const ctx = await browser.newContext({ ...ctxOpts, locale: "tr-TR", timezoneId: "Europe/Istanbul", reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") problems.push(`${name}: konsol hatası: ${m.text()}`); });
  page.on("pageerror", (e) => problems.push(`${name}: sayfa hatası: ${e.message}`));
  await page.route(/google\.com/, (r) => r.abort());
  await page.goto("http://localhost:4173/", { waitUntil: "networkidle" });
  // Belirme animasyonlarını tamamla
  await page.evaluate(() => document.querySelectorAll(".reveal, [data-draw]").forEach((e) => e.classList.add("is-in")));
  await page.waitForTimeout(2200);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (overflow > 1) {
    const culprits = await page.evaluate(() => {
      const w = document.documentElement.clientWidth;
      return [...document.querySelectorAll("body *")].filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.right <= w + 1 || r.width === 0) return false;
        for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o !== "visible") return p === document.body; }
        return true;
      }).slice(0, 8).map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join(".")} sağ=${Math.round(el.getBoundingClientRect().right)}`);
    });
    problems.push(`${name}: yatay taşma ${overflow}px → ${culprits.join(", ")}`);
  }
  await page.screenshot({ path: `shots/${name}-ilk-ekran.png` });
  await actions(page, name);
  await page.screenshot({ path: `shots/${name}-tam.png`, fullPage: true });
  await ctx.close();
}

await shoot("masaustu", { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await shoot("tablet", { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 1 });
await shoot("mobil", { ...devices["iPhone 13"] }, async (page, name) => {
  await page.click("[data-burger]");
  await page.waitForTimeout(800);
  await page.screenshot({ path: `shots/${name}-menu.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);
  for (const id of ["yol-yardimi", "araclar", "ebat", "konum"]) {
    await page.evaluate((i) => document.getElementById(i).scrollIntoView(), id);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `shots/${name}-${id}.png` });
  }
  await page.fill("#ebat-girdi", "18.4-38");
  await page.press("#ebat-girdi", "Enter");
  await page.waitForTimeout(400);
  await page.evaluate(() => document.querySelector(".decoder__out").scrollIntoView());
  await page.screenshot({ path: `shots/${name}-ebat-traktor.png` });
  const tabs = await page.$$(".garage__tabs [role=tab]");
  for (let i = 0; i < tabs.length; i++) {
    await tabs[i].click();
    await page.waitForTimeout(700);
    const art = await page.$(".garage__art");
    if (art) await art.screenshot({ path: `shots/${name}-arac-${i + 1}.png` });
  }
});

await browser.close();
server.close();
fs.writeFileSync("shots/rapor.txt", problems.length ? problems.join("\n") : "Sorun yok");
console.log(problems.length ? problems.join("\n") : "Sorun yok");
if (problems.length) process.exitCode = 1;
