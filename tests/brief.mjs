// The "how to play" page (lib/brief.js): in every game it comes up once the lobby and the film are over, waits for as long as anybody likes, and starts the game
// from the TV (button or Enter) or from any phone, which shows the same page. Uphill Battle and Capitalism have their own.
// Usage: npm run dev:nologin, then: node tests/brief.mjs http://127.0.0.1:8787 [shots-dir or -] [solo|party|both] [games, comma separated]
import { createRequire } from "node:module";
import { BRIEFS } from "../site/js/data/briefs.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3] === "-" ? "" : process.argv[3], mode = process.argv[4] || "both", bad = [], K = 2.5;
const games = process.argv[5] ? process.argv[5].split(",") : Object.keys(BRIEFS), parts = (n) => Array.from({ length: n }, (_, k) => games.filter((_, i) => i % n === k)).filter((x) => x.length);
const b = await chromium.launch();
const open = async (o) => { const c = await b.newContext(o); await c.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, K); return c.newPage(); };
/** Final Reel explains itself in five full screen pictures (lib/reelscenes.js), which cover the header; its button comes with the last one. */
const own = (id) => id === "final-reel";
/** From the menu to the page: through the lobby, how many are playing, and the film. */
async function upTo(p, id) {
  await p.evaluate((id) => { location.hash = "#/" + id; }, id);
  const end = Date.now() + 45_000, page = p.locator(own(id) ? ".hs-in:not(.out)" : `.brf.br-${id}:not(.out)`);
  while (Date.now() < end) {
    if (await page.count()) { await p.waitForFunction(() => !document.querySelector("#curtain.closing, #curtain.closed")); return page; }
    for (const s of [".film-skip", '.lobby-restart', ".lobby-start:not([disabled])", '.tg-center button:has-text("3")']) { const e = p.locator(s).first(); if (await e.isVisible().catch(() => false)) { await e.click({ timeout: 800 }).catch(() => {}); break; } }
    await p.waitForTimeout(120);
  }
  throw new Error("the page never came up");
}
const leave = async (p) => { await p.evaluate(() => { location.hash = "#/"; }); await p.waitForTimeout(500); };
const gone = (p) => p.locator(".brf, .hs-in").first().waitFor({ state: "detached", timeout: 6000 });
const spill = (p, sel) => p.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight + 1); }).map((e) => e.className || e.tagName), sel);

async function solo(ids) {
  const p = await open({ viewport: { width: 1280, height: 720 } }); let at = ""; p.on("pageerror", (e) => bad.push(`${at}: ${e.message}`)); await p.goto(`${base}/app/?nowelcome#/`); await p.waitForTimeout(600);
  for (const [i, id] of ids.entries()) try {
    at = id; const page = await upTo(p, id), btn = page.locator(own(id) ? ".hs-go" : ".br-go"); await p.waitForTimeout(700);
    if (own(id)) { await btn.waitFor({ timeout: 20000 }); await p.waitForTimeout(600); }
    if (await p.locator(".lobby3").count()) bad.push(`${id}: the lobby is still there under the page`);
    if (!await page.count()) bad.push(`${id}: the page went away by itself`);
    const out = await spill(p, ".brf :is(.br-title, .br-say, li, .br-go, .br-host img, .br-card, .br-bub)"); if (out.length) bad.push(`${id}: off the screen: ${out}`);
    if (shots) await p.screenshot({ path: `${shots}/tv-${id}.jpg`, type: "jpeg", quality: 88 });
    if (await p.evaluate(() => { const e = document.querySelector(".topbar a, .topbar button"), r = e.getBoundingClientRect(); return !!document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest(".brf"); })) bad.push(`${id}: the page covers the header`);
    await p.waitForFunction(() => document.activeElement?.closest(".brf, .hs-in"), null, { timeout: 8000 }).catch(() => bad.push(`${id}: the button never got the focus`));
    if (i % 2) await p.keyboard.press("Enter"); else await btn.click({ timeout: 4000, force: true });
    await gone(p); await p.waitForTimeout(1600); if (shots) await p.screenshot({ path: `${shots}/after-${id}.jpg`, type: "jpeg", quality: 70 });
    if (await p.locator("body.briefing, .brf").count()) bad.push(`${id}: the page is still about`);
  } catch (e) { bad.push(`${id}: ${e.message.split("\n")[0]}`); if (shots) await p.screenshot({ path: `${shots}/fail-${id}.jpg`, type: "jpeg" }).catch(() => {}); } finally { await leave(p); }
  // leaving with the page up takes it away
  if (ids.length) { at = ids[0] + " (left)"; try { if (own(ids[0])) { await p.reload(); await p.waitForTimeout(600); } await upTo(p, ids[0]); await leave(p); await gone(p); } catch (e) { bad.push(`${at}: ${e.message.split("\n")[0]}`); } }
  await p.context().close();
}
async function party(ids) {
  const p = await open({ viewport: { width: 1280, height: 720 } }); let at = ""; p.on("pageerror", (e) => bad.push(`${at} party: ${e.message}`)); await p.goto(`${base}/app/?nowelcome#/`);
  const code = await (await p.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal"].map(async (name) => { const ph = await open({ ...devices["iPhone 13"] }); ph.on("pageerror", (e) => bad.push(`${at} phone: ${e.message}`)); await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph; }));
  for (const [i, id] of ids.entries()) try {
    at = id; await upTo(p, id); const ph = phones[i % 3], go = ph.locator(".br-phone .br-go"); await go.waitFor({ timeout: 6000 }); await ph.waitForTimeout(300);
    const wide = await ph.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); if (wide) bad.push(`${id}: the phone page is too wide`);
    const out = await spill(ph, ".br-phone :is(.br-go, .br-title, li)"); if (out.length) bad.push(`${id}: off the phone's screen: ${out}`);
    if (shots) await ph.screenshot({ path: `${shots}/phone-${id}.jpg`, type: "jpeg", quality: 80 });
    await go.click({ timeout: 4000, force: true }); await gone(p); await ph.waitForTimeout(400); if (await ph.locator(".br-phone").count()) bad.push(`${id}: the phone still shows the page`);
  } catch (e) { bad.push(`${id} party: ${e.message.split("\n")[0]}`); if (shots) await p.screenshot({ path: `${shots}/failparty-${id}.jpg`, type: "jpeg" }).catch(() => {}); } finally { await leave(p); }
}
if (mode !== "party") await Promise.all(parts(3).map(solo)); if (mode !== "solo") await Promise.all(parts(2).map(party));
await b.close(); if (bad.length) { console.error(bad.join("\n")); process.exit(1); } console.log(`How to play pages: all good (${games.length} games, ${mode})`);
