// Doodle Duel: The House draws (solo on the TV), then a TV and three phones where players draw and guess,
// through the real Worker (run `npm run dev` first). Fails on any page error or a game that doesn't finish.
// Usage: node tests/doodle.mjs http://127.0.0.1:8787 [shots-dir]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");

const base = process.argv[2] || "http://127.0.0.1:8787";
const shots = process.argv[3];
const SPEED = 6;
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
  page.on("console", (m) => m.type() === "error" && !/WebSocket|Failed to load resource/.test(m.text()) && errors.push(`${who}: ${m.text()}`));
};
const tvCtx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
await setup(tvCtx);
const tv = await tvCtx.newPage();
watch(tv, "TV");
const rnd = (n) => Math.floor(Math.random() * n);
let shot = 0;
const snap = async (pg, name) => { if (shots) await pg.screenshot({ path: `${shots}/${name}.png` }).catch(() => {}); };

async function run(label, mode, step, limit = 300_000) {
  await tv.goto(`${base}/`); await tv.goto(`${base}/#/doodle-duel`);
  await tv.locator(".dd-mopt").filter({ hasText: mode }).click();
  if (label === "solo") await snap(tv, "tv-lobby");
  await tv.getByRole("button", { name: "Start" }).click();
  const t0 = Date.now();
  while (Date.now() - t0 < limit) {
    if (await tv.locator(".result").count()) break;
    await step(Date.now() - t0);
    const next = tv.locator("main .btn-row button:visible, .grail-next button:visible").filter({ hasText: /^(Next|Final scores)/ });
    if (await next.count()) await next.first().click({ timeout: 500 }).catch(() => {});
    await tv.waitForTimeout(80);
  }
  const done = await tv.locator(".result").count();
  console.log(`${label.padEnd(6)} ${done ? "finished" : "DID NOT FINISH"} in ${Math.round((Date.now() - t0) / 1000)}s`);
  if (!done) { errors.push(`${label} did not finish`); await snap(tv, `${label}-stuck`); }
  else await snap(tv, `${label}-end`);
}

// Solo: The House draws; answer once some of the drawing is showing.
let soloShot = 0;
await run("solo", "The House draws", async (t) => {
  const a = tv.locator("main .answers button.answer:not([disabled])");
  if (await a.count()) {
    if (!soloShot++) { await tv.waitForTimeout(1200); await snap(tv, "tv-house"); }
    await tv.waitForTimeout(400);
    await a.nth(rnd(4)).click({ timeout: 500 }).catch(() => {});
  }
});

// Party: TV + three phones, players draw.
await tv.goto(base + "/");
// The menu opens a room by itself (join plaque, 2026-12-07) and reuses the solo run's code, so close it and open a
// fresh one: a reused room would replay the solo game's last messages to the phones instead of "You're in".
await tv.locator(".room-btn.live").waitFor({ timeout: 10_000 }).catch(() => {});
await tv.locator(".room-btn").evaluate((b) => b.click()); // the room pill is tucked away on the menus (as in tests/party.mjs)
await tv.locator(".room-pop button").first().waitFor({ timeout: 10_000, state: "attached" });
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
let word = "", drew = 0, rounds = 0;
const seen = {};
async function phoneTurn(ph, i) {
  const pad = (s) => ph.locator("#pad " + s);
  if (await pad(".dd-word").count()) { if (!seen.pick) { seen.pick = 1; await snap(ph, "phone-pick"); } await pad(".dd-word").nth(rnd(3)).click({ timeout: 800 }).catch(() => {}); return; }
  if (await pad(".dd-pcanvas").count()) {
    word = (await pad(".dd-pword b").textContent().catch(() => "")) || word;
    if (drew < 2) {
      drew++;
      const b = await pad(".dd-pcanvas").boundingBox();
      if (b) {
        await pad(".dd-ink").nth(drew + 1).click().catch(() => {});
        await ph.mouse.move(b.x + b.width * 0.2, b.y + b.height * 0.3); await ph.mouse.down();
        for (let k = 0; k <= 24; k++) { const a = (k / 24) * Math.PI * 2; await ph.mouse.move(b.x + b.width * (0.5 + 0.3 * Math.cos(a) * (drew === 1 ? 1 : 0.5)), b.y + b.height * (0.5 + 0.3 * Math.sin(a))); }
        await ph.mouse.up();
      }
      if (drew === 2) { await ph.waitForTimeout(300); if (!seen.draw) { seen.draw = 1; await snap(ph, "phone-draw"); } }
    }
    return;
  }
  if (await pad(".dd-gin").count()) {
    const n = await pad(".dd-mine span").count();
    if (n === 0) { await pad(".dd-gin").fill("banana split"); await pad(".dd-gform button").click().catch(() => {}); return; }
    if (n === 1 && word && drew >= 2) {
      if (!seen.guess) { seen.guess = 1; await snap(ph, "phone-guess"); await snap(tv, "tv-drawing"); }
      if (i !== 2 || rounds % 2) { await pad(".dd-gin").fill(word.toLowerCase()); await pad(".dd-gform button").click().catch(() => {}); }
    }
  }
}
await run("party", "Players draw", async () => {
  if (await tv.locator(".dd-reveal").count()) { if (drew) { rounds++; if (rounds === 1) { await tv.waitForTimeout(1200); await snap(tv, "tv-reveal"); } } drew = 0; word = ""; }
  await Promise.all(phones.map(phoneTurn));
});
await browser.close();
if (errors.length) { console.error("Errors:\n" + [...new Set(errors)].join("\n")); process.exit(1); }
console.log("Doodle Duel passed solo and with phones.");
