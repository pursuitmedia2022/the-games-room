// Phony: plays it pass-the-remote on the TV (3 to 8 players), then with a TV and three phones
// through the real Worker (run `npm run dev` first). Fails on any page error or a game that doesn't finish.
// Usage: node tests/phony.mjs http://127.0.0.1:8787 [shots-dir] [rounds]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");

const base = process.argv[2] || "http://127.0.0.1:8787";
const shots = process.argv[3];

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
  page.on("console", (m) => { if (/^PN /.test(m.text()) && process.env.DEBUG) console.log(who, m.text()); }); page.on("console", (m) => m.type() === "error" && !/WebSocket|Failed to load resource/.test(m.text()) && errors.push(`${who}: ${m.text()}`));
};
const tvCtx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
await setup(tvCtx);
const tv = await tvCtx.newPage();
watch(tv, "TV");
const rnd = (n) => Math.floor(Math.random() * n);
const clickAny = async (loc) => { const n = await loc.count(); if (n) await loc.nth(rnd(n)).click({ timeout: 800 }).catch(() => {}); return n; };

async function playOn(id, label, step, limit = +(process.env.LIMIT || 240_000)) {
  await tv.goto(`${base}/app/?nobrief`); await tv.goto(`${base}/app/?nobrief#/${id}`);
  await tv.getByRole("button", { name: "Start" }).click();
  const t0 = Date.now();
  let shot = 0;
  while (Date.now() - t0 < limit) {
    if (errors.length || await tv.locator(".result").count()) break;
    if (shots && shot < +(process.env.SHOTS || 2) && Date.now() - t0 > 3000 + shot * +(process.env.EVERY || 15000)) await tv.screenshot({ path: `${shots}/${label}-${id}-${shot++}.png` });
    if (await tv.locator(".film .film-skip").count()) { if (shots) await tv.screenshot({ path: `${shots}/${label}-${id}-film.png` }); console.log(`${label.padEnd(6)} on the TV: ${await tv.locator(".film").first().getAttribute("aria-label").catch(() => "a film")}`); await tv.keyboard.press("Escape"); await tv.locator(".film").waitFor({ state: "detached", timeout: 10_000 }); }
    await step();
    const next = tv.locator("main .tg-actbar button:visible, main .btn-row button:visible").filter({ hasText: /^(Next|See scores|Final scores)/ });
    if (await next.count()) await next.first().click({ timeout: 500 }).catch(() => {});
    await tv.waitForTimeout(60);
  }
  const done = await tv.locator(".result").count();
  console.log(`${label.padEnd(6)} ${id.padEnd(10)} ${done ? "finished" : "DID NOT FINISH"} in ${Math.round((Date.now() - t0) / 1000)}s`);
  if (!done) { errors.push(`${label} ${id} did not finish`); if (shots) await tv.screenshot({ path: `${shots}/${label}-${id}-stuck.png` }); }
}

// Solo on the TV: click any button the game offers.
const soloStep = async () => { await clickAny(tv.locator("main .tg-actions button:not([disabled]), main .lobby-start")); };
if (!process.env.PARTY_ONLY) for (let r = 0; r < RUNS; r++) await playOn("phony", "solo", soloStep);

// Party: a TV and two phones.
await tv.goto(base + "/app/?nobrief");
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
for (const name of ["Ann", "Bea", "Cal"]) {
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
let opened = 0;
async function phoneTurn(ph, i) {
  const pad = (s) => ph.locator("#pad " + s);
  const snap = async (k) => { if (shots && !phoneShot[k]) { phoneShot[k] = 1; await ph.screenshot({ path: `${shots}/phone-${k}.png` }).catch(() => {}); } };
  if (!(await pad(".pn-p").count())) return;
  if (!(await pad(".c3p-btn, .pn-pword").count())) { if (i === 0) await snap("idle"); return; }
  const kind = (await pad(".ij-plist").count()) ? "vote" : (await pad(".pn-pword").count()) ? "guess" : (await pad(".pn-card").count()) ? "card" : "other";
  // hold to see the card, wherever there is one (it may be gone again by the time we press)
  if (kind === "card" && await pad(".pn-ppeek:not(.open)").count()) {
    const held = await pad(".pn-ppeek").first().dispatchEvent("pointerdown", {}, { timeout: 500 }).then(() => true, () => false);
    if (held && await pad(".pn-ppeek.open").count() && !(await pad(".pn-card b").count())) errors.push("a phone's card opened without a word on it");
    if (held) opened++;
  }
  await snap(kind + "-" + ((await pad(".c3p-btn").first().textContent({ timeout: 200 }).catch(() => "")) || "").replace(/\W+/g, "-"));
  if (kind === "vote") await clickAny(pad(".ij-pick"));
  if (kind === "guess") return clickAny(pad(".pn-pword"));
  const go = pad(".c3p-btn.gold:not([disabled])");
  if (await go.count()) return go.first().click({ timeout: 800 }).catch(() => {});
}
for (let r = 0; r < RUNS; r++) await playOn("phony", "party", async () => { await Promise.all(phones.map(phoneTurn)); });

// A fourth phone joins, then vanishes just after the cards are dealt: the round must carry on without it.
const dee = await (await browser.newContext({ ...devices["iPhone 13"] })).newPage();
await dee.goto(`${base}/play?code=${code}`);
await dee.locator(".name-input").fill("Dee");
await dee.getByRole("button", { name: "Join" }).click();
await dee.locator(".rm-view, .wait-text").first().waitFor({ timeout: 10_000 });
let dealt = 0;
await playOn("phony", "drop", async () => {
  if (!dealt && await dee.locator("#pad .pn-card").count()) { dealt = Date.now(); await dee.close(); }
  await Promise.all(phones.map(phoneTurn));
  if (dealt > 1 && await tv.locator(".pn-seat.on").count()) {
    const s = (Date.now() - dealt) / 1000; dealt = 1;
    console.log(`       clues started ${s.toFixed(1)}s after a phone left`);
    if (s > 9) errors.push(`waited ${s}s for a phone that had left`);
  }
});
if (!opened) errors.push("no phone could look at its card");
if (!dealt) errors.push("drop: Dee never got a card");
await browser.close();
if (errors.length) { console.error("Errors:\n" + [...new Set(errors)].join("\n")); process.exit(1); }
console.log("Phony passed pass-the-remote and with phones.");
