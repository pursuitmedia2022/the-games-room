// Plays every game start to finish in a headless browser and fails on any page error.
// Usage: serve ./site on a port, then: node tests/smoke.mjs http://127.0.0.1:8787 [shots-dir]
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const base = process.argv[2] || "http://127.0.0.1:8787";
const shots = process.argv[3];
const GAMES = [ // Final Reel has its own test: tests/reel.mjs
  "odd-one-out"]; // Sound Check (tests/soundcheck.mjs), Timeline (tests/timeline.mjs), Double Bill, The Last Million and One Take have their own tests: tests/doublebill.mjs, tests/liveateight.mjs

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 800 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && !m.location().url.endsWith("/api/here") /* needs a login, off in tests */ && errors.push(m.text()));
// Speed timers up so timed games finish quickly.
await page.addInitScript(() => {
  const realNow = performance.now.bind(performance);
  const start = realNow();
  performance.now = () => start + (realNow() - start) * 6;
  const st = window.setTimeout;
  window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / 6, ...a);
});

await page.goto(base + "/app/?nobrief");
await page.waitForSelector(".pcard");
if (shots) await page.screenshot({ path: `${shots}/hub.png`, fullPage: true });

// Every card in every hub has its own rank and suit, also with the casino games put away (16 board games).
const twins = await page.evaluate(async () => {
  const [{ HUBS, tableOn }, { hubCards }] = await Promise.all([import("/js/games/hubs.js"), import("/js/lib/menucards.js")]);
  const bad = [];
  for (const casino of [true, false]) {
    tableOn(casino);
    for (const x of HUBS) {
      const seen = new Set();
      for (const c of hubCards(x)) {
        const corner = c.querySelector(".ix")?.innerHTML || "";
        if (!corner || /undefined/.test(c.outerHTML) || seen.has(corner)) bad.push(`${x.name}: ${c.getAttribute("aria-label")}`);
        seen.add(corner);
      }
    }
  }
  tableOn(true);
  return bad;
});
if (twins.length) errors.push("Cards with no rank or the same rank and suit: " + twins.join(", "));

for (const id of GAMES) {
  await page.goto(`${base}/app/?nobrief#/${id}`);
  await page.getByRole("button", { name: /^(Start|Play)$/ }).click(); await page.locator(".fp .lobby-start").click({ timeout: 3000 }).catch(() => {}); // a game played online: start without waiting for anybody
  const deadline = Date.now() + 90_000;
  let shot = false;
  while (Date.now() < deadline) {
    if (await page.locator(".result").count()) break;
    if (shots && !shot && (await page.locator(".answer, .event, input[type=range]").count())) {
      await page.waitForTimeout(150);
      await page.screenshot({ path: `${shots}/${id}.png` });
      shot = true;
    }
    // Click whatever moves the game forward (a placed Timeline card would only come back off the line).
    const clickable = page.locator(".answer:not([disabled]):not(.placed), .ob-crate:not([disabled]), .event:not([disabled]), .btn:not([disabled])");
    const n = await clickable.count();
    if (n) {
      const el = clickable.nth(Math.floor(Math.random() * n));
      await el.click({ timeout: 1000 }).catch(() => {});
    }
    await page.waitForTimeout(60);
  }
  const done = await page.locator(".result").count();
  const score = done ? (await page.locator(".result .scoreboard:not(.hiscores) tr", { hasText: "Player" }).first().textContent({ timeout: 5000 }).catch(() => "")).trim() : "-"; // the person's own row, among the computer players
  if (done && !/\d/.test(score)) errors.push(`${id}: no score for the player on the end page`);
  console.log(`${id.padEnd(14)} ${done ? "finished" : "DID NOT FINISH"}  score ${score}`);
  if (!done) errors.push(`${id} did not finish`);
  if (shots && done) await page.screenshot({ path: `${shots}/${id}-result.png` });
}

// Mobile layout check: no horizontal scroll at phone width.
await page.setViewportSize({ width: 375, height: 760 });
for (const id of ["", "odd-one-out", "timeline"]) {
  await page.goto(`${base}/app/?nobrief#/${id}`);
  if (id) await page.getByRole("button", { name: /^(Start|Play)$/ }).click();
  await page.waitForTimeout(400);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 0) errors.push(`horizontal scroll on /${id} at 375px (${overflow}px)`);
  if (shots) await page.screenshot({ path: `${shots}/mobile-${id || "hub"}.png` });
}

await browser.close();
if (errors.length) { console.error("Errors:\n" + errors.join("\n")); process.exit(1); }
console.log("All games played through with no errors.");
