// Final Reel: plays a Quick game against the computer for a while, then checks the win screen.
// Usage: node tests/reel.mjs http://127.0.0.1:8787 [shots-dir]
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787";
const shots = process.argv[3];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
await page.addInitScript(() => {
  const st = window.setTimeout, si = window.setInterval;
  window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / 4, ...a);
  window.setInterval = (fn, ms, ...a) => si(fn, (ms || 0) / 4, ...a);
  matchMedia = ((m) => (q) => (q.includes("reduced-motion") ? { matches: true } : m.call(window, q)))(window.matchMedia);
});
await page.goto(base + "/?nobrief#/final-reel");
await page.waitForSelector(".fr-setup");
if (shots) await page.screenshot({ path: `${shots}/reel-setup.png` });
// one player, so the computer joins
await page.click('[data-a="pedit"][data-i="1"]');
await page.click('[data-a="rm"][data-i="1"]');
await page.click('[data-a="opt"][data-k="len"][data-v="quick"]');
await page.click('[data-a="opt"][data-k="timer"][data-v="0"]');
await page.click('[data-a="start"]');
await page.locator(".film-skip").click({ timeout: 8000 }); // the trailer, which plays once
await page.waitForSelector(".fr-board");
if (shots) await page.screenshot({ path: `${shots}/reel-board.png` });
/** The winner's film, on its way to the scores: let it run a moment, then skip it. */
let films = 0;
const film = async () => { if (!(await page.locator('.film[aria-label="The winner\'s film"]').count())) return false; films++; await page.waitForTimeout(3000); if (shots) await page.screenshot({ path: `${shots}/reel-winfilm.png` }); await page.locator(".film-skip").click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(800); return true; };
let answered = 0, shotQ = false, shotDir = false;
const end = Date.now() + 40_000;
while (Date.now() < end) {
  if (await page.locator(".fr-win").count()) break;
  if (await film()) continue;
  const dir = page.locator(".fr-dir");
  if (await dir.count()) { if (shots && !shotDir) { await page.screenshot({ path: `${shots}/reel-dir.png` }); shotDir = true; } await dir.first().click({ timeout: 1500 }).catch(() => {}); continue; }
  const roll = page.locator("#fr-roll");
  if (await roll.count()) { await roll.click({ timeout: 1500 }).catch(() => {}); await page.waitForTimeout(150); continue; }
  const ans = page.locator(".fr-q:not(.fr-done):not(.fr-cpu) .fr-ans");
  if (await ans.count()) { if (shots && !shotQ) { await page.screenshot({ path: `${shots}/reel-question.png` }); shotQ = true; } await ans.nth(Math.floor(Math.random() * 4)).click({ timeout: 1500 }).catch(() => {}); answered++; continue; }
  const nx = page.locator("#fr-next");
  if (await nx.count()) { await nx.click({ timeout: 1500 }).catch(() => {}); continue; }
  await page.waitForTimeout(100);
}
console.log("answered", answered);
// Jump to one answer from winning: give player 1 a full reel and put them next to a piece space.
// (If the first game already finished, start a fresh one to edit.)
await page.goto(base + "/?nobrief#/");
await page.goto(base + "/?nobrief#/final-reel");
await page.waitForSelector(".fr-setup");
if (!(await page.locator('[data-a="resume"]').count())) { await page.click('[data-a="start"]'); await page.waitForSelector(".fr-board"); }
await page.evaluate(() => {
  const g = JSON.parse(localStorage.getItem("gamesroom:reel:game"));
  g.players[0].pieces = { gen: 1, his: 1, geo: 1 }; g.players[0].pos = 1; g.turn = 0; g.roll = 0;
  localStorage.setItem("gamesroom:reel:game", JSON.stringify(g));
});
await page.goto(base + "/?nobrief#/");
await page.goto(base + "/?nobrief#/final-reel");
await page.click('[data-a="resume"]');
// keep trying until a final question comes up, then answer it right
const end2 = Date.now() + 90_000; // the dice are random, so reaching a piece space can take a few turns
let won = false;
while (Date.now() < end2 && !won) {
  if (await page.locator(".fr-win").count()) { won = true; break; }
  if (await film()) continue;
  const dir = page.locator(".fr-dir");
  if (await dir.count()) {
    // prefer a piece space
    const labels = await dir.allTextContents();
    const k = labels.findIndex((t) => /piece/.test(t));
    await dir.nth(k >= 0 ? k : 0).click({ timeout: 1500 }).catch(() => {}); continue;
  }
  const roll = page.locator("#fr-roll");
  if (await roll.count()) { await roll.click({ timeout: 1500 }).catch(() => {}); await page.waitForTimeout(150); continue; }
  const ans = page.locator(".fr-q:not(.fr-done):not(.fr-cpu) .fr-ans");
  if (await ans.count()) {
    // answer right using the saved question
    const idx = await page.evaluate(() => [...document.querySelectorAll(".fr-ans")].length);
    for (let i = 0; i < idx; i++) { await page.keyboard.press(String(i + 1)); if (await page.locator(".fr-ans.ok").count()) break; }
    continue;
  }
  const nx = page.locator("#fr-next");
  if (await nx.count()) { await nx.click({ timeout: 1500 }).catch(() => {}); continue; }
  await page.waitForTimeout(100);
}
if (won) { await page.waitForTimeout(800); if (shots) await page.screenshot({ path: `${shots}/reel-win.png` }); }
const m = await browser.newPage({ viewport: { width: 375, height: 760 } });
await m.goto(base + "/?nobrief#/final-reel");
await m.waitForSelector(".fr-setup");
const over = await m.evaluate(() => document.querySelector(".fr").scrollWidth > innerWidth + 1);
if (shots) await m.screenshot({ path: `${shots}/reel-mobile.png` });
await browser.close();
const fail = [];
if (errors.length) fail.push("errors: " + errors.join(" | "));
if (answered < 2) fail.push("too few questions answered: " + answered);
if (!won) fail.push("never reached the win screen");
if (over) fail.push("mobile overflow");
if (fail.length) { console.error("FAIL", fail); process.exit(1); }
console.log("ok: Final Reel played, won, no errors");
