// Plays Broadside on a phone held sideways and takes a picture about every second, to look for words and buttons on top of each other.
// usage: node phonewalk.mjs <out folder> <w> <h> <pictures> [address] [speed]   (npm run dev first; FONTS as in winfilm.mjs)
import { createRequire } from "node:module"; import fs from "node:fs"; const { chromium } = createRequire(import.meta.url)("playwright");
const [out, w, h, n, base = "http://127.0.0.1:8787", speed = 2] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36" }), p = await c.newPage();
p.on("pageerror", (e) => console.log("ERROR", e.message));
await p.addInitScript((speed) => { const now = performance.now.bind(performance), s = now(); performance.now = () => s + (now() - s) * speed; const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => raf(() => f(performance.now())); const st = setTimeout, si = setInterval; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / speed, ...a); window.setInterval = (f, ms, ...a) => si(f, Math.max(4, (ms || 0) / speed), ...a); }, +speed);
const fonts = process.env.FONTS ? fs.readdirSync(process.env.FONTS).map((f) => [f.replace(/\.\w+$/, ""), "data:font/ttf;base64," + fs.readFileSync(process.env.FONTS + "/" + f, "base64")]) : [];
await p.goto(`${base}/app/?nowelcome#/broadside`, { waitUntil: "load" }); await p.evaluate(async (l) => { for (const [a, u] of l) document.fonts.add(await new FontFace(a, `url(${u})`).load()); }, fonts);
const tap = (l) => l.first().click({ timeout: 700, force: true }).catch(() => {}); let i = 0, last = 0;
const snap = async (tag) => { await p.screenshot({ path: `${out}/${String(i++).padStart(3, "0")}-${tag}.png` }).catch(() => {}); last = Date.now(); };
await p.waitForTimeout(2500); await snap("lobby");
for (const t0 = Date.now(); i < +n && Date.now() - t0 < 600000;) {
  const has = async (s) => (await p.locator(s).count().catch(() => 0)) > 0, rail = await p.evaluate(() => document.querySelector(".c3-rail")?.textContent?.slice(0, 40).replace(/[^\w]+/g, "_") || "x").catch(() => "x");
  if (await has(".result")) { await p.waitForTimeout(2500); await snap("result"); break; }
  if (Date.now() - last > 1000) await snap(rail);
  if (await has(".brf .br-go")) { await p.waitForTimeout(1200); await snap("brief"); await tap(p.locator(".brf .br-go")); await p.waitForTimeout(800); }
  else if (await has(".film-skip")) await tap(p.locator(".film-skip"));
  else if (await has(".b2-card[tabindex='0']")) { await p.waitForTimeout(1800); await snap("captains"); await tap(p.locator(".b2-card.c-wigglesworth")); await p.waitForTimeout(1500); await snap("captains2"); await tap(p.locator(".b2-card.c-wigglesworth")); }
  else if (await has(".fp .lobby-start")) { await snap("fp"); await tap(p.locator(".fp .lobby-start")); }
  else if (i < 4 && await p.getByRole("button", { name: /^(Start|Play)$/ }).count()) { await tap(p.getByRole("button", { name: /^(Start|Play)$/ })); await p.waitForTimeout(800); }
  else if (await p.locator("main .tg-actions button").filter({ hasText: /set sail/ }).count()) { await p.waitForTimeout(600); await snap("place"); await tap(p.locator("main .tg-actions button").filter({ hasText: /set sail/ })); }
  else if (await has(".b2-special[aria-pressed=false]") && !(await has(".b2-special[aria-pressed=true]"))) { await snap("special"); await p.locator(".b2-special").nth(Math.floor(Math.random() * 3)).click({ timeout: 700, force: true }).catch(() => {}); await snap("special2"); }
  else if (await has(".bs-cell")) { const q = p.locator(".bs-cell"), k = await q.count(); await q.nth(Math.floor(Math.random() * k)).click({ timeout: 700, force: true }).catch(() => {}); }
  await p.waitForTimeout(120);
}
console.log(i, "pictures"); await b.close();
