// Inside Job: plays it solo on the TV (you + 4 computer players), then with a TV and PHONES phones (3, or as many as you say up to 8; computers fill it up to 5)
// through the real Worker (run `npm run dev` first). Fails on any page error or a game that doesn't finish.
// Usage: node tests/insidejob.mjs http://127.0.0.1:8787 [shots-dir] [rounds]
// The phones flick, drag and slide as often as they tap, so both ways are tried.
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");

const base = process.argv[2] || "http://127.0.0.1:8787";
const shots = process.argv[3];
const GAMES = ["inside-job"];
const RUNS = +(process.argv[4] || 2);
const SPEED = 5;
const browser = await chromium.launch();
const errors = [];
const setup = (ctx) => ctx.addInitScript((speed) => {
  const realNow = performance.now.bind(performance), start = realNow();
  performance.now = () => start + (realNow() - start) * speed;
  const st = window.setTimeout, si = window.setInterval;
  window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / speed, ...a);
  window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / speed), ...a);
}, SPEED);
const watch = (page, who) => {
  page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`));
  page.on("console", (m) => { if (/^IJ /.test(m.text()) && process.env.DEBUG) console.log(who, m.text()); }); page.on("console", (m) => m.type() === "error" && !/WebSocket|Failed to load resource/.test(m.text()) && errors.push(`${who}: ${m.text()}`));
};
const tvCtx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
await setup(tvCtx);
const tv = await tvCtx.newPage();
watch(tv, "TV");
const rnd = (n) => Math.floor(Math.random() * n);
const clickAny = async (loc) => { const n = await loc.count(); if (n) await loc.nth(rnd(n)).click({ timeout: 800 }).catch(() => {}); return n; };

async function playOn(id, label, step, limit = +(process.env.LIMIT || 240_000)) {
  await tv.goto(`${base}/?nobrief`); await tv.goto(`${base}/?nobrief#/${id}`);
  await tv.getByRole("button", { name: "Start" }).click();
  const t0 = Date.now();
  let shot = 0;
  while (Date.now() - t0 < limit) {
    if (await tv.locator(".result").count()) break;
    if (shots && shot < +(process.env.SHOTS || 2) && Date.now() - t0 > 3000 + shot * +(process.env.EVERY || 15000)) await tv.screenshot({ path: `${shots}/${label}-${id}-${shot++}.png` });
    await step();
    const next = tv.locator("main .tg-actbar button:visible, main .btn-row button:visible").filter({ hasText: /^(Next|See scores|Final scores)/ });
    if (await next.count()) await next.first().click({ timeout: 500 }).catch(() => {});
    await tv.waitForTimeout(60);
  }
  const done = await tv.locator(".result").count();
  console.log(`winner's film on: ${wins}`); wins = 0;
  console.log(`${label.padEnd(6)} ${id.padEnd(10)} ${done ? "finished" : "DID NOT FINISH"} in ${Math.round((Date.now() - t0) / 1000)}s`);
  if (!done) { errors.push(`${label} ${id} did not finish`); if (shots) await tv.screenshot({ path: `${shots}/${label}-${id}-stuck.png` }); }
}

// Solo on the TV: skip the film, then press whatever the game offers.
let wins = 0; // how often the winner's film came on
const skipFilm = async () => { if (await tv.locator('.film[aria-label="The winner\'s film"]').count()) { wins++; await tv.waitForTimeout(1500); if (shots) await tv.screenshot({ path: `${shots}/winfilm-${wins}.png` }); } const b = tv.locator(".film-skip"); if (await b.count()) await b.click({ timeout: 500 }).catch(() => {}); };
const soloStep = { "inside-job": async () => { await skipFilm(); for (const s of [".mn-tap", ".mn-hand button", ".mn-acts button:not([disabled])"]) if (await clickAny(tv.locator(s))) return; } };
if (!process.env.PARTY_ONLY) for (let r = 0; r < RUNS; r++) await playOn("inside-job", "solo", soloStep["inside-job"]);

// Party: a TV and the phones.
if (process.env.SOLO) { await browser.close(); if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); } process.exit(0); }
await tv.goto(base + "/?nobrief");
// The menu opens a room by itself (join plaque, 2026-12-07) and reuses the solo run's code, so close it and open a
// fresh one: a reused room would replay the solo game's last messages to the phones instead of "You're in".
await tv.locator(".room-btn.live").waitFor({ timeout: 10_000 }).catch(() => {});
await tv.locator(".room-btn").evaluate((b) => b.click()); // the room pill is tucked away on the menus now (as in tests/party.mjs)
await tv.locator(".room-pop button").first().waitFor({ state: "attached", timeout: 10_000 });
const closeRoom = tv.getByRole("button", { name: "Close room", includeHidden: true });
if (await closeRoom.count()) await closeRoom.evaluate((b) => b.click());
await tv.getByRole("button", { name: /Open a room/, includeHidden: true }).evaluate((b) => b.click());
const code = (await tv.locator(".room-code").textContent({ timeout: 10_000 })).trim();
const phones = [];
for (const name of ["Ann", "Bea", "Cal", "Dee", "Eli", "Flo", "Gus", "Hal"].slice(0, +(process.env.PHONES || 3))) {
  const ctx = await browser.newContext({ ...devices["iPhone 13"] });
  await setup(ctx);
  const ph = await ctx.newPage();
  watch(ph, name);
  await ph.goto(`${base}/play?code=${code}`);
  await ph.locator(".name-input").fill(name);
  await ph.getByRole("button", { name: "Join" }).click();
  await ph.locator(".rm-view, .wait-text:has-text(\"You're in\")").first().waitFor({ timeout: 10_000 });
  phones.push(ph);
}
await tv.keyboard.press("Escape");
const phoneShot = {};
const drag = async (ph, from, dx, dy) => { const b = await from.boundingBox({ timeout: 500 }).catch(() => null); if (!b) return; const x = b.x + b.width / 2, y = b.y + b.height / 2; await ph.mouse.move(x, y); await ph.mouse.down(); for (let k = 1; k <= 5; k++) await ph.mouse.move(x + dx * k / 5, y + dy * k / 5); await ph.mouse.up(); };
async function phoneTurn(ph, i) {
  const pad = (s) => ph.locator("#pad " + s), has = async (s) => !!(await pad(s).count());
  const snap = async (k) => { if (shots && !phoneShot[k]) { phoneShot[k] = 1; await ph.waitForTimeout(350); await ph.screenshot({ path: `${shots}/phone-${k}.png` }).catch(() => {}); } };
  const go = pad(".go:not([disabled])"), press = async () => { if (await go.count()) await go.first().click({ timeout: 800 }).catch(() => {}); };
  if (!(await has(".mnp"))) return;
  if (await has(".mnp-track")) { await snap("crew"); if (rnd(2)) await drag(ph, pad(".mnp-track"), -120, 0); return press(); }
  if (await has(".mnp-peek")) {
    const idle = !(await has(".go")); if (idle && phoneShot.peek) return; await snap(idle ? "idle" : "role");
    const b = await pad(".mnp-peek").boundingBox({ timeout: 500 }).catch(() => null); if (!b) return; await ph.mouse.move(b.x + b.width / 2, b.y + 60); await ph.mouse.down(); await ph.waitForTimeout(80); await snap(idle ? "peek" : "role-open"); await ph.mouse.up(); return press();
  }
  if (await has(".mnp-dark")) { await clickAny(pad(".mnp-who")); await drag(ph, pad(".mnp-dark"), 60, 40); await snap("torch"); return press(); }
  if (await has(".mnp-who")) { await clickAny(pad(".mnp-who")); await snap("pick" + (await pad("h2").first().textContent({ timeout: 300 }).catch(() => "")).replace(/\W+/g, "-").slice(0, 24)); return press(); }
  const cards = pad(".mnp-cards button.ij-card"), n = await cards.count();
  if (n) {
    const burn = await has(".mnp-candle"), c = cards.nth(rnd(n)); await snap(burn ? "burn" : (await has(".mnp-pair")) ? "vote" : "play");
    if (rnd(2)) { await c.click({ timeout: 800 }).catch(() => {}); return press(); }
    if (!burn) return drag(ph, c, 0, -220);
    const a = await c.boundingBox({ timeout: 500 }).catch(() => null), f = await pad(".mnp-candle").boundingBox({ timeout: 500 }).catch(() => null); if (a && f) await drag(ph, c, f.x + f.width / 2 - a.x - a.width / 2, f.y + f.height / 2 - a.y - a.height / 2); return;
  }
  if (await go.count()) await snap("other" + (await pad("h2").first().textContent({ timeout: 300 }).catch(() => "")).replace(/\W+/g, "-").slice(0, 24));
  const g = await go.count(); if (g) await go.nth(rnd(g)).click({ timeout: 800 }).catch(() => {});
}
for (let r = 0; r < RUNS; r++) await playOn("inside-job", "party", async () => { await skipFilm(); await Promise.all(phones.map(phoneTurn)); });
await browser.close();
if (errors.length) { console.error("Errors:\n" + [...new Set(errors)].join("\n")); process.exit(1); }
console.log("Inside Job passed solo and with phones.");
