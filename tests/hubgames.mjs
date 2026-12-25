// Classic, Casino and Drinking hub games: plays each one solo on the TV, then with a TV and two phones
// through the real Worker (run `npm run dev` first). Fails on any page error or a game that doesn't finish.
// Usage: node tests/hubgames.mjs http://127.0.0.1:8787 [shots-dir] [game ids, comma separated]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");

const base = process.argv[2] || "http://127.0.0.1:8787";
const shots = process.argv[3];
const ALL = ["five-dice", "checkers", "chess", "blackjack", "roulette", "holdem", "craps",
  "kings-cup", "ride-the-bus", "never-have-i-ever", "most-likely-to", "truth-or-sip", "last-orders", "balls-deep"];
const GAMES = process.argv[4] ? process.argv[4].split(",") : ALL;
const SPEED = 5;
const browser = await chromium.launch();
const errors = [];
const setup = (ctx) => ctx.addInitScript((speed) => {
  localStorage.setItem("gamesroom:adult", "1");
  const realNow = performance.now.bind(performance);
  const start = realNow();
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

async function playOn(id, label, step, limit = /^(chess|checkers|balls-deep)$/.test(id) ? 360_000 : 150_000) {
  await tv.goto(`${base}/#/${id}`);
  await tv.getByRole("button", { name: "Start" }).click();
  const end = Date.now() + limit;
  let shot = 0;
  while (Date.now() < end) {
    if (await tv.locator(".result").count()) break;
    if (shots && shot < 1 && Date.now() > end - limit + 6000) { await tv.screenshot({ path: `${shots}/${label}-${id}.png` }); shot++; }
    const skip = tv.locator(".film:not(.out) .film-skip"); if (await skip.count()) await skip.click({ timeout: 800 }).catch(() => {}); // Five Dice and Chess have two films
    await step();
    await tv.waitForTimeout(60);
  }
  const done = await tv.locator(".result").count();
  console.log(`${label.padEnd(6)} ${id.padEnd(18)} ${done ? "finished" : "DID NOT FINISH"}`);
  if (!done) { errors.push(`${label} ${id} did not finish`); if (shots) await tv.screenshot({ path: `${shots}/${label}-${id}-stuck.png` }); }
}

// Solo: click anything the game offers in the main area.
for (const id of GAMES) {
  await playOn(id, "solo", async () => {
    // Roulette's table has dozens of spots, so press Spin some of the time or it never gets there.
    const go = tv.locator("main button:not([disabled]):visible, .grail-next button:visible").filter({ hasText: /^(Spin|Next spin|See scores|Final scores)/ });
    if (Math.random() < 0.3 && await go.count()) return go.first().click({ timeout: 800 }).catch(() => {});
    const c = tv.locator("main button:not([disabled]):visible, .grail-next button:visible");
    const n = await c.count();
    if (n) await c.nth(Math.floor(Math.random() * n)).click({ timeout: 800 }).catch(() => {});
  });
}

// Party: a TV and two phones.
await tv.goto(base + "/");
// The menu opens a room by itself (join plaque, 2026-12-07) and reuses the solo run's code, so close it and open a
// fresh one: a reused room would replay the solo game's last messages to the phones instead of "You're in".
await tv.locator(".room-btn.live").waitFor({ timeout: 10_000 }).catch(() => {});
await tv.locator(".room-btn").evaluate((b) => b.click()); // the header pill is hidden behind the felt rails now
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
let phoneShots = 0;
async function phoneTurn(ph, i) {
  // Chess: drag one of your pieces to a square it can go to.
  const can = ph.locator("#pad .ch-phone .ck-sq.can");
  if (await can.count()) {
    const from = can.nth(Math.floor(Math.random() * (await can.count())));
    await from.click({ timeout: 500 }).catch(() => {});
    const dests = ph.locator("#pad .ch-phone .ck-sq.dest");
    const k = await dests.count();
    if (!k) return;
    const fb = await from.boundingBox(), tb = await dests.nth(Math.floor(Math.random() * k)).boundingBox();
    if (!fb || !tb) return;
    await ph.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2); await ph.mouse.down();
    await ph.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2 + tb.height * 0.4, { steps: 6 }); await ph.mouse.up();
    return;
  }
  // Crazy Eights on the phone: tap a playable card to lift it, tap again to play it.
  const fanCards = ph.locator("#pad .pk-fan-card.can");
  if (await fanCards.count() && Math.random() < 0.85) {
    const c = fanCards.nth(Math.floor(Math.random() * (await fanCards.count())));
    await c.click({ timeout: 500, force: true }).catch(() => {}); await c.click({ timeout: 500, force: true }).catch(() => {});
    return;
  }
  // Checkers on the phone: tap a piece that can move, then one of its glowing squares.
  const ckCan = ph.locator("#pad .pk-ck .ck-sq.can");
  if (await ckCan.count()) {
    await ckCan.nth(Math.floor(Math.random() * (await ckCan.count()))).click({ timeout: 500 }).catch(() => {});
    const d = ph.locator("#pad .pk-ck .ck-sq.dest");
    if (await d.count()) await d.first().click({ timeout: 500 }).catch(() => {});
    return;
  }
  // Hold'em: Fold / Call / Raise on your go (mostly call so hands reach a showdown); on the raise screen pick Raise.
  const he = ph.locator("#pad .he-pbtn");
  if (await he.count()) {
    if (shots && phoneShots < 30 && Math.random() < 0.3) await ph.screenshot({ path: `${shots}/phone-he-${phoneShots++}.png` }).catch(() => {});
    const k = await he.count(), r = Math.random();
    return he.nth(k > 3 ? k - 1 : r < 0.1 ? 0 : r < 0.85 ? 1 : k - 1).click({ timeout: 500 }).catch(() => {});
  }
  // Blackjack: chips then Deal me in; on your go mostly Hit / Stand, sometimes Double or Split.
  const bjChips = ph.locator("#pad .bj-p .bj-prack button:not([disabled])");
  if (await bjChips.count()) {
    if (shots && phoneShots < 40 && Math.random() < 0.2) await ph.screenshot({ path: `${shots}/phone-bj-${phoneShots++}.png` }).catch(() => {});
    if (Math.random() < 0.5) return bjChips.nth(Math.floor(Math.random() * Math.min(3, await bjChips.count()))).click({ timeout: 500 }).catch(() => {});
    return ph.locator("#pad .bj-p .bj-pbtn.on:not([disabled])").click({ timeout: 500 }).catch(() => {});
  }
  const bjAct = ph.locator("#pad .bj-p .bj-grid .bj-pbtn:not([disabled])");
  if (await bjAct.count()) {
    if (shots && phoneShots < 40 && Math.random() < 0.2) await ph.screenshot({ path: `${shots}/phone-bj-${phoneShots++}.png` }).catch(() => {});
    const k = await bjAct.count(), r = Math.random();
    return bjAct.nth(r < 0.45 ? 0 : r < 0.85 || k < 3 ? 1 : k - 1).click({ timeout: 500 }).catch(() => {});
  }
  // Craps: shooter throws; bettors tap a bet or two then Done.
  const crThrow = ph.locator("#pad .cr-p .cr-pbtn.on").filter({ hasText: "Throw" });
  if (await crThrow.count()) return crThrow.click({ timeout: 500 }).catch(() => {});
  const crRows = ph.locator("#pad .cr-p .cr-row:not([disabled]), #pad .cr-p .cr-numsp button");
  if (await crRows.count()) {
    if (shots && phoneShots < 40 && Math.random() < 0.2) await ph.screenshot({ path: `${shots}/phone-cr-${phoneShots++}.png` }).catch(() => {});
    if (Math.random() < 0.5) return crRows.nth(Math.floor(Math.random() * (await crRows.count()))).click({ timeout: 500 }).catch(() => {});
    return ph.locator("#pad .cr-p .cr-pbtn.on").click({ timeout: 500 }).catch(() => {});
  }
  // Three Card Poker: peek at the cards first.
  const covers = ph.locator("#pad .pk-cover:not(.off)");
  if (await covers.count()) { await covers.first().click({ timeout: 500 }).catch(() => {}); return; }
  // Roulette: put a chip or two on the table, then lock in.
  const spots = ph.locator("#pad .rl-pboard .rspot");
  if (await spots.count()) {
    await spots.nth(Math.floor(Math.random() * (await spots.count()))).click({ timeout: 500 }).catch(() => {});
    return ph.locator("#pad .rl-pbtns .btn").last().click({ timeout: 500 }).catch(() => {});
  }
  const opts = ph.locator("#pad button.pc, #pad button.die, #pad .pad-btn, #pad .pk-tile:not(.hit), #pad .pk-item, #pad .dk-btn, #pad .pk-key, #pad .pk-mini, #pad .pk-stub, #pad .pk-buzz, #pad .pk-chip, #pad .pk-box, #pad .pk-pill, #pad .pk-circle.small, #pad .pk-deck:not([disabled]), #pad .pk-suit, #pad .pk-zone, #pad .pk-kcard, #pad .pk-line-row, #pad .pk-die[role=button], #pad .pk-knob-ball, #pad .pk-face, #pad .bp-tap");
  const n = await opts.count();
  if (!n) return;
  if (shots && i === 0 && phoneShots < 30 && Math.random() < 0.15) await ph.screenshot({ path: `${shots}/phone-${phoneShots++}.png` }).catch(() => {});
  // Prefer a playable card or a real choice over toggling dice forever.
  const cards = ph.locator("#pad button.pc");
  if (await cards.count() && Math.random() < 0.8) return cards.nth(Math.floor(Math.random() * (await cards.count()))).click({ timeout: 500 }).catch(() => {});
  const pads = ph.locator("#pad .pad-btn, #pad .pk-tile:not(.hit), #pad .pk-item, #pad .dk-btn, #pad .pk-key, #pad .pk-mini, #pad .pk-stub, #pad .pk-buzz, #pad .pk-chip, #pad .pk-box, #pad .pk-pill, #pad .pk-circle.small, #pad .pk-deck:not([disabled]), #pad .pk-suit, #pad .pk-zone, #pad .pk-kcard, #pad .pk-line-row, #pad .pk-die[role=button], #pad .pk-knob-ball, #pad .pk-face, #pad .bp-tap");
  const k = await pads.count();
  if (k) return pads.nth(Math.floor(Math.random() * k)).click({ timeout: 500 }).catch(() => {});
  await opts.nth(Math.floor(Math.random() * n)).click({ timeout: 500 }).catch(() => {});
}
for (const id of GAMES) {
  await playOn(id, "party", async () => {
    await Promise.all(phones.map(phoneTurn));
    const next = tv.locator("main .btn-row button, main .tg-actbar .btn-row button").filter({ hasText: /^(Next|See scores|Final scores)/ });
    if (await next.count()) await next.first().click({ timeout: 500 }).catch(() => {});
  }); // random chess and checkers get longer (see playOn): random chess can run to the 300-move draw, and each move now animates on the TV
}
await browser.close();
if (errors.length) { console.error("Errors:\n" + [...new Set(errors)].join("\n")); process.exit(1); }
console.log("Hub games passed solo and with phones.");
