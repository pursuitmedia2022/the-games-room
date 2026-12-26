// Party test: one TV and three phones play every game through the real Worker (run `npm run dev` first).
// Usage: node tests/party.mjs http://127.0.0.1:8787 [shots-dir]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");

const base = process.argv[2] || "http://127.0.0.1:8787";
const shots = process.argv[3];
const ONLY = process.argv[4] ? process.argv[4].split(",") : null;
const GAMES = ONLY?.filter((g) => g !== "final-reel") || [ // Final Reel: tests/reel-party below; One Take: tests/liveateight.mjs; Lie Detector: tests/truthmachine.mjs; Odd One Out: tests/overboard.mjs
];
const NAMES = ["Ann", "Bea", "Cal"];
const SPEED = 5;

const browser = await chromium.launch();
const errors = [];
const fast = (ctx) => ctx.addInitScript((speed) => {
  const realNow = performance.now.bind(performance);
  const start = realNow();
  performance.now = () => start + (realNow() - start) * speed;
  const st = window.setTimeout, si = window.setInterval;
  window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / speed, ...a);
  window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / speed), ...a);
}, SPEED);
const watch = (page, who) => {
  page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && !/WebSocket/.test(m.text()) && errors.push(`${who}: ${m.text()}`));
};

const tvCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await fast(tvCtx);
const tv = await tvCtx.newPage();
watch(tv, "TV");
await tv.goto(base + "/?nobrief");
// The menu opens a room by itself (join plaque, 2026-12-07) and reuses the solo run's code, so close it and open a
// fresh one: a reused room would replay the solo game's last messages to the phones instead of "You're in".
await tv.locator(".room-btn.live").waitFor({ timeout: 10_000 }).catch(() => {});
// On the menus the room pill is tucked away (the plaque shows the code, 2026-12-08 felt rails), so press it from script.
await tv.locator(".room-btn").evaluate((b) => b.click());
await tv.locator(".room-pop button").first().waitFor({ state: "attached", timeout: 10_000 });
const closeRoom = tv.getByRole("button", { name: "Close room", includeHidden: true });
if (await closeRoom.count()) await closeRoom.evaluate((b) => b.click());
await tv.getByRole("button", { name: /Open a room/, includeHidden: true }).evaluate((b) => b.click());
const code = (await tv.locator(".room-code").textContent({ timeout: 10_000 })).trim();
console.log("Room", code);

const phones = [];
for (const name of NAMES) {
  const ctx = await browser.newContext({ ...devices["iPhone 13"] });
  await fast(ctx);
  const ph = await ctx.newPage();
  watch(ph, name);
  await ph.goto(`${base}/play?code=${code}`);
  await ph.locator(".name-input").fill(name);
  await ph.getByRole("button", { name: "Join" }).click();
  await ph.locator(".rm-view, .wait-text:has-text(\"You're in\")").first().waitFor({ timeout: 10_000 });
  phones.push(ph);
}
await tv.locator(".who.in").nth(NAMES.length - 1).waitFor({ state: "attached", timeout: 10_000 });
console.log("All phones joined");
if (shots) {
  await tv.screenshot({ path: `${shots}/party-lobby.png` });
  await phones[0].screenshot({ path: `${shots}/phone-joined.png` });
}

// Every kind of answer control a phone can show (plain buttons and the per-game controls in js/phone/).
const PADS = ".pad-btn, .pk-buzz, .pk-tile:not(.hit), .pk-item, .dk-btn, .pk-key, .pk-mini, .pk-stub, .pk-tray .pk-ev, .pk-climb, .rp-roll:not(:disabled), .rp-way:not(:disabled), .rp-answers:not(.locked) .rp-ans, .rp-next:not(:disabled)";
async function phoneTurn(ph) {
  // Tap whatever the phone offers: order items first, then lock / answer buttons.
  const events = ph.locator(".event:not(.placed)");
  if (await events.count()) { await events.first().click({ timeout: 500 }).catch(() => {}); return; }
  const lock = ph.locator(".btn.big:not([disabled])");
  if (await lock.count()) { await lock.first().click({ timeout: 500 }).catch(() => {}); return; }
  const pads = ph.locator(PADS);
  const n = await pads.count();
  if (n) await pads.nth(Math.floor(Math.random() * n)).click({ timeout: 500 }).catch(() => {});
}

for (const id of GAMES) {
  await tv.goto(`${base}/?nobrief#/${id}`);
  await tv.getByRole("button", { name: "Start" }).click();
  const deadline = Date.now() + 120_000;
  let shotPhone = false;
  while (Date.now() < deadline) {
    if (await tv.locator(".result").count()) break;
    if (shots && !shotPhone && (await phones[0].locator(PADS + ", .event, input[type=range]").count())) {
      await tv.screenshot({ path: `${shots}/party-${id}-tv.png` });
      await phones[0].screenshot({ path: `${shots}/party-${id}-phone.png` });
      shotPhone = true;
    }
    await Promise.all(phones.map(phoneTurn));
    // The host skips the talk-it-over pause after each reveal with Next.
    const next = tv.locator("main .btn-row button").filter({ hasText: /^(Next|See scores|Final scores)/ });
    if (await next.count()) await next.first().click({ timeout: 500 }).catch(() => {});
    // The TV only needs to press things the phones can't (e.g. Bank in solo); in party it mostly waits.
    await tv.waitForTimeout(80);
  }
  const done = await tv.locator(".result").count();
  const table = done ? (await tv.locator(".result .scoreboard").innerText().catch(() => "")).replace(/\s+/g, " ") : "";
  console.log(`${id.padEnd(14)} ${done ? "finished" : "DID NOT FINISH"}  ${table}`);
  if (!done) { errors.push(`${id} did not finish`); if (shots) await tv.screenshot({ path: `${shots}/party-${id}-stuck.png` }); }
  if (done) {
    await phones[0].locator(".big-score").waitFor({ timeout: 5000 }).catch(() => errors.push(`${id}: phone didn't get its final score`));
    if (shots) await tv.screenshot({ path: `${shots}/party-${id}-result.png` });
  }
}

// Final Reel: the phones are the players. Each rolls, picks a way and answers on their own phone.
if (!ONLY || ONLY.includes("final-reel")) {
  await tv.goto(`${base}/?nobrief#/final-reel`);
  await tv.waitForSelector(".fr-setup");
  const rows = await tv.locator(".fr-lwho .fr-pchip").count();
  if (rows !== NAMES.length) errors.push(`final-reel: setup shows ${rows} players, expected ${NAMES.length}`);
  await tv.click('[data-a="opt"][data-k="len"][data-v="quick"]');
  await tv.click('[data-a="start"]');
  await tv.locator(".film-skip").click({ timeout: 8000 });
  await tv.waitForSelector(".fr-board");
  const seen = new Set();
  const end = Date.now() + 60_000;
  let shot = false;
  while (Date.now() < end && !(await tv.locator(".fr-win").count())) {
    const film = tv.locator('.film[aria-label="The winner\'s film"] .film-skip');
    if (await film.count()) await film.click({ timeout: 2000 }).catch(() => {});
    if (await tv.locator(".fr-q.fr-done").count()) seen.add(await tv.locator(".fr-qt").innerText().catch(() => ""));
    if (shots && !shot && (await tv.locator(".fr-q:not(.fr-done)").count())) {
      await tv.screenshot({ path: `${shots}/party-final-reel-tv.png` });
      await phones[0].screenshot({ path: `${shots}/party-final-reel-phone.png` }).catch(() => {});
      shot = true;
    }
    await Promise.all(phones.map(phoneTurn));
    // The host skips the talk-it-over pause after each reveal with Next.
    const next = tv.locator("main .btn-row button").filter({ hasText: /^(Next|See scores|Final scores)/ });
    if (await next.count()) await next.first().click({ timeout: 500 }).catch(() => {});
    await tv.waitForTimeout(80);
  }
  console.log(`${"final-reel".padEnd(14)} ${seen.size} questions answered on phones${(await tv.locator(".fr-win").count()) ? ", game won" : ""}`);
  if (seen.size < 3) errors.push(`final-reel: only ${seen.size} questions answered from phones`);
}

await browser.close();
if (errors.length) { console.error("Errors:\n" + [...new Set(errors)].join("\n")); process.exit(1); }
console.log("Party test passed: every game played by a TV and three phones.");
