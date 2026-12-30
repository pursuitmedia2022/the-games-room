// Five Dice: Wanted! Plays solo and parties with phones through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/fivedice.mjs http://127.0.0.1:8787 [shots-dir] [solo|cup|party|shapes] [phones, 2 to 8]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), errors = [], DIE = ".dc-die, .rd-die"; // the dice are a real 3D cup and throw (lib/dicecup.js), or on a slow TV the painted ones (lib/rolldice.js): "cup" is played with the first, the rest with the second
const check = (ok, what) => { if (!ok) errors.push(what); }, num = (t) => +(t || "").replace(/\D/g, "");
const browser = await chromium.launch(), K = 4;
const fast = (ctx, k = K) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
/** The intro film before the first game, or the winner's film: is it on, does it say who won, and does Skip end it. */
const film = async (p, name, label) => { const f = p.locator(".film:not(.out)"); await f.waitFor({ timeout: 25_000 }); check(await f.getAttribute("aria-label") === label, `${name}: the wrong film`); await shot(p, `${name}-film`, 900); await f.locator(".film-skip").click(); await f.waitFor({ state: "detached" }); };
const INTRO = "The Five Dice intro film", WIN = "The winner's film", taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
/** Anything over the edge, under the bottom row, or cut off. */
const fits = async (p, who) => check(...await p.evaluate((who) => {
  const bot = document.querySelector(".fw-rail").getBoundingClientRect(), bad = [];
  for (const e of document.querySelectorAll(".fw-poster, .fw-card, .rd-die:not(.off), .dc-die:not(.off), .fw-roll, .fw-title")) { const r = e.getBoundingClientRect(), low = e.matches(".fw-roll, .fw-title") ? innerHeight : bot.top + (e.matches(".rd-die") ? r.height * .16 : 0); if (r.left < 0 || r.right > innerWidth || r.top < 40 || r.bottom > low) bad.push(`${e.className} ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`); }
  for (const e of document.querySelectorAll(".fw-name > span, .fw-head, .fw-want")) if (e.scrollWidth > e.clientWidth + 1 && !/Longn/.test(e.textContent)) bad.push(`cut off: ${e.textContent}`);
  return [!bad.length, `${who}: ${bad.join("; ")}`];
}, who));

async function solo(cup = 0, turns = 13) { // the 3D cup is slow without a graphics card, so it only plays the first few turns
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/app/?nobrief&nowelcome&cup=${cup}#/five-dice`); await p.locator(".lobby-start").waitFor(); await shot(p, "solo-lobby", 400); await p.locator(".lobby-start").click(); await film(p, "solo-intro", INTRO); await p.locator(".fw-roll").waitFor();
  await shot(p, "solo-start", 400); let want = 0, zeros = 0;
  for (let turn = 0; turn < turns; turn++) {
    await p.locator(".fw-roll").click(); if (!turn) await shot(p, "solo-rolling", 170); await p.locator(".fw-roll:has-text('Roll again')").waitFor({ timeout: 8000 });
    if (turn % 3 === 0) { await p.locator(DIE).nth(1).click(); await p.locator(DIE).nth(3).click(); check(await p.locator(".dc-die.held, .rd-die.held").count() === 2, "two dice should be kept"); if (!turn) await shot(p, "solo-kept", 200);
      const kept = await p.locator(DIE).nth(1).getAttribute("aria-label"); await p.locator(".fw-roll").click(); await p.locator(".fw-bar:has-text('One roll left') .fw-roll").waitFor({ timeout: 8000 }); check(await p.locator(DIE).nth(1).getAttribute("aria-label") === kept, "a kept die changed"); await fits(p, "solo"); }
    const zero = turn > 3 && zeros < 1 && await p.locator(".fw-row.open.zero").count(), row = zero ? p.locator(".fw-row.open.zero").first() : p.locator(".fw-row.open.best, .fw-row.open").first(); const pts = num(await row.locator("b").textContent());
    if (turn % 2) { await row.focus(); await p.keyboard.press("Enter"); } else await row.click(); want += pts;
    if (zero) { zeros++; await shot(p, "solo-out", 170); await p.waitForTimeout(80); await shot(p, "solo-doors"); } else if (turn === 1) await shot(p, "solo-paid", 200);
    if (turn < 12) { await p.waitForFunction(() => document.querySelector(".fw-poster.turn")?.dataset.pid.startsWith("cpu"), null, { timeout: 15000 }); if (!turn) await shot(p, "solo-other", 900); await p.locator(".fw-roll:has-text('Roll the dice')").waitFor({ timeout: 25_000 }); }
  }
  if (turns < 13) { console.log("cup: played"); return ctx.close(); }
  await p.locator(".fw-roll:has-text('Final scores')").waitFor(); const got = num(await p.locator('.fw-poster:not([data-pid^="cpu"]) .fw-name b').textContent()); check(got === want || got === want + 35, `the bounty should be ${want}, not ${got}`); await p.locator(".fw-roll").click(); if (want) await film(p, "solo-win", WIN);
  await p.locator(".result").waitFor(); await shot(p, "solo-result", 700); check(await p.locator(".result .scoreboard:not(.hiscores) tr").count() === 3, "there should be three players on the end page"); check((await p.locator(".result .scoreboard:not(.hiscores) tr", { hasText: "Player 1" }).first().textContent()).replace(/\D/g, "").endsWith(String(got)), "the end page has another score"); console.log(`solo: ${want}, thrown out ${zeros} times`); await ctx.close();
}

async function group(n) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 9); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const NAMES = ["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, n), phones = await Promise.all(NAMES.map(async (name) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c, 9); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph;
  }));
  await tv.goto(`${base}/app/?nobrief&nowelcome&cup=0#/five-dice`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click(); await film(tv, `tv${n}-intro`, INTRO); await tv.locator(".fw-poster").nth(n - 1).waitFor();
  const T = `tv${n}-`, end = Date.now() + 200_000; let turns = 0; await fits(tv, `TV of ${n}`);
  while (Date.now() < end && !await tv.locator(".result, .film:not(.out)").count()) {
    for (const [i, ph] of phones.entries()) {
      if (!await ph.locator(".p5-dice, .p5-sheet").count()) { if (i === 1 && turns) await shot(ph, "phone-waiting"); continue; }
      const rows = ph.locator(".p5-sheet .pk-line-row");
      if (await rows.count()) { if (turns > n) await shot(ph, "phone-sheet", 200); const zero = turns % 5 === 4 && await ph.locator(".p5-sheet .zero").count(); await (zero ? ph.locator(".p5-sheet .zero").first() : ph.locator(".p5-sheet .best, .p5-sheet .pk-line-row").first()).tap({ timeout: 1500 }).catch(() => {}); turns++;
        await tv.waitForTimeout(260); if (zero && turns > n) await shot(tv, `${T}out`); else if (turns === 2) await shot(tv, `${T}stamp`); await fits(tv, `TV of ${n}, turn ${turns}`); if (turns === n * 5) await shot(tv, `${T}middle`, 700); }
      else if (await ph.locator(".p5-btns .alt").count()) { if (turns === 1) { await ph.locator(".p5-die").first().tap({ timeout: 1500 }).catch(() => {}); await ph.waitForTimeout(250); await shot(ph, "phone-kept"); await shot(tv, `${T}kept`); } await ph.getByRole("button", { name: "Score it" }).tap({ timeout: 1500 }).catch(() => {}); }
      else { if (turns === 0) await shot(ph, "phone-roll", 200); await ph.locator(".p5-btns button").first().tap({ timeout: 1500 }).catch(() => {}); }
    }
    await tv.waitForTimeout(40);
  }
  await film(tv, `tv${n}-win`, WIN); await tv.locator(".result").waitFor({ timeout: 9000 }).catch(() => {});
  check(await tv.locator(".result").count(), `the party of ${n} did not finish`); check(turns >= n * 13, `${turns} turns for ${n} players`); await shot(tv, `${T}result`, 900); console.log(`party of ${n} (${code}): ${turns} turns`);
  await Promise.all([ctx, ...phones.map((p) => p.context())].map((c) => c.close()));
}
async function shapes() {
  await Promise.all([[1280, 720], [1280, 800], [1024, 768], [2560, 1080], [1920, 1080], [844, 390]].map(async ([width, height]) => {
    const small = Math.min(width, height) < 500, ctx = await browser.newContext({ viewport: { width, height }, ...(small ? { hasTouch: true, isMobile: true } : {}) }); await fast(ctx); const p = await ctx.newPage(); watch(p, `${width}x${height}`);
    await p.goto(`${base}/app/?nobrief&nowelcome&cup=0#/five-dice`); await p.locator(".lobby-start").click(); await film(p, `${width}x${height}`, INTRO); await p.locator(".fw-roll, .tg-btn").first().click(); await p.locator(".fw-roll:has-text('Roll again'), .tg-btn:has-text('Roll again')").first().waitFor(); await p.waitForTimeout(300);
    if (await p.locator("#fw").count()) await fits(p, `${width}x${height}`); else check(small, `${width}x${height}: no saloon`); await shot(p, `shape-${width}x${height}`); await ctx.close();
  })); console.log("shapes looked at");
}
await Promise.all([(!only || only === "solo") && solo(), (!only || only === "cup") && solo(1, 2), (!only || only === "party") && group(N), (!only || only === "shapes") && shapes()].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Five Dice: all good");
