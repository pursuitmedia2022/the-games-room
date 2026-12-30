// Hold'em: The Doghouse. Plays solo and parties with phones through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/doghouse.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|shapes] [phones, 2 to 8]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); }, num = (t) => +(t || "").replace(/\D/g, "");
const browser = await chromium.launch();
const fast = (ctx, k) => ctx.addInitScript((k) => {
  localStorage.setItem("gamesroom:adult", "1");
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set();
/** The intro film before the first hand: it comes on, and Skip ends it. */
const film = async (p, name) => { const f = p.locator(".film:not(.out)"); await f.waitFor({ timeout: 25_000 }); check(await f.getAttribute("aria-label") === "The Doghouse Poker intro film", `${name}: the wrong film`); await shot(p, `${name}-film`, 900); await f.locator(".film-skip").click(); await f.waitFor({ state: "detached" }); };
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }).catch(() => {}); } };
/** The winner's film, if one of the players beat the dogs: once, and only before the scores. */
const walkies = async (p, name) => { const f = p.locator(".film:not(.out)"); if (!await f.count()) return false; check(await f.getAttribute("aria-label") === "The winner's film", `${name}: the wrong film at the end`); await shot(p, `${name}-win`, 900); await f.locator(".film-skip").click({ timeout: 2000 }).catch(() => {}); await f.waitFor({ state: "detached" }); console.log(`${name}: a player won, walkies`); return true; };
/** Anything over the edge, under the bottom row, or on top of something it shouldn't cover. */
const fits = async (p, who) => check(...await p.evaluate((who) => {
  const bad = [], bot = document.querySelector(".dh-band")?.getBoundingClientRect(); if (!bot) return [true, ""];
  const box = (s) => [...document.querySelectorAll(s)].map((e) => [e, e.getBoundingClientRect()]), hit = (a, b, m = 3) => a.left < b.right - m && b.left < a.right - m && a.top < b.bottom - m && b.top < a.bottom - m;
  for (const [e, r] of box(".dh-chip, .dh-plate, .dh-mv, .dh-up, .dh-bet, .dh-board, .dh-pot, .dh-bub, .dh-in")) if (r.left < -1 || r.right > innerWidth + 1 || r.top < 40 || r.bottom > bot.top) bad.push(`out: ${e.className} ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
  const plates = box(".dh-plate"), ups = box(".dh-up"), bets = box(".dh-bet"), board = box(".dh-board")[0], mine = box(".dh-mine:not(.folded) .pc")[0];
  for (const L of [plates, ups, bets]) L.forEach(([a, r], i) => L.slice(i + 1).forEach(([b, q]) => hit(r, q) && bad.push(`touching: ${a.className} ${a.textContent.trim().slice(0, 20)} / ${b.textContent.trim().slice(0, 20)}`)));
  for (const [e, r] of [...plates, ...ups, ...bets]) if (board && hit(r, board[1], 5)) bad.push(`${e.className} is on the shared cards`);
  if (mine && board && hit(mine[1], board[1])) bad.push("your cards are on the shared cards");
  for (const [e] of box(".dh-tx b, .dh-say b, .dh-say span")) if (e.scrollWidth > e.clientWidth + 1 && !/Longn/.test(e.textContent)) bad.push(`cut off: ${e.textContent}`);
  const row = box(".dh-rl .dh-tx, .dh-rc > *, .dh-raise > *, .dh-secs").map((x) => x[1]); row.forEach((r) => (r.left < 0 || r.right > innerWidth) && bad.push("a button is off the screen"));
  return [!bad.length, `${who}: ${[...new Set(bad)].join("; ")}`];
}, who));
/** All the chips at the table: it must never change. */
const money = (p) => p.evaluate(() => [...document.querySelectorAll(".dh-seat:not(.win) .dh-plate b, .dh-pot b, .dh-bet b")].reduce((t, e) => t + (+e.textContent.replace(/\D/g, "") || 0), 0));

async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 5); const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/app/?nobrief&nowelcome#/holdem`); await p.locator(".lobby-start").waitFor(); check(!await p.evaluate(() => document.body.dataset.felt), "the lobby should keep its usual look");
  await p.getByText("Last one standing").click(); await p.locator(".lobby-start").click(); await film(p, "solo"); await p.locator(".dh-b").first().waitFor({ timeout: 15_000 });
  check(await p.locator(".dh-seat").count() === 5, "you and four dogs should sit down"); await shot(p, "solo-go", 100); let hands = 0; const end = Date.now() + 100_000;
  while (Date.now() < end && !await p.locator(".result").count()) {
    if (await walkies(p, "solo")) continue; const b = p.locator(".dh-b"), n = await b.count(); await fits(p, "solo");
    if (await p.locator(".dh-toss").count()) await shot(p, "solo-toss"); if (await p.locator(".dh-in").count()) await shot(p, "solo-kennel"); if (await p.locator(".dh-up").count()) await shot(p, "solo-reveal", 60); if (await p.locator(".dh-won").count()) await shot(p, "solo-won", 60);
    if (n) { if (await p.locator(".dh-board .pc").count() >= 3) await shot(p, "solo-flop"); const all = p.locator(".dh-b", { hasText: "All in" }); hands++; await (hands % 3 === 0 && await all.count() ? all.last() : b.nth(1)).click({ timeout: 600 }).catch(() => {}); }
    await p.waitForTimeout(50);
  }
  check(await p.locator(".result").count(), "solo did not finish"); await shot(p, "solo-result", 700); console.log(`solo: ${hands} goes`); await ctx.close();
}

async function group(n) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 7); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const NAMES = ["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, n), phones = await Promise.all(NAMES.map(async (name) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c, 7); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); return ph;
  }));
  await tv.goto(`${base}/app/?nobrief&nowelcome#/holdem`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); if (n > 3) await tv.getByText("Last one standing").click(); await tv.locator(".lobby-start").click(); await film(tv, `tv${n}`);
  const T = `tv${n}-`, end = Date.now() + 150_000, seats = Math.max(5, n); let goes = 0, most = 0; await tv.locator(".dh-plate").nth(seats - 1).waitFor({ timeout: 15_000 });
  while (Date.now() < end && !await tv.locator(".result").count()) {
    if (await walkies(tv, `tv${n}`)) continue; await fits(tv, `TV of ${n}`); most = Math.max(most, await tv.locator(".dh-in").count());
    if (await tv.locator(".dh-up").count() > 2) await shot(tv, `${T}reveal`, 80); if (await tv.locator(".dh-in").count() > 3) await shot(tv, `${T}kennels`); if (await tv.locator(".dh-toss").count()) await shot(tv, `${T}toss`);
    if (await tv.locator(".dh-bet").count() > Math.min(4, n - 1)) { await shot(tv, `${T}bets`); if (await tv.locator(".dh-seat").count() === seats && !await tv.locator(".dh-won, .dh-fly").count()) check(await money(tv) === seats * 1000 || await tv.locator(".dh-fly, .dh-won, .dh-up").count(), `TV of ${n}: the chips don't add up`); }
    await Promise.all(phones.map(async (ph, i) => {
      const b = ph.locator("#pad .he-pbtn"), k = await b.count(); if (!k) { if (goes > n && i === 1 && await ph.locator(".he-peek").count()) await shot(ph, "phone-waiting"); return; }
      goes++; await shot(ph, "phone-go"); const all = ph.locator("#pad .he-pbtn", { hasText: "All in" });
      if (goes === 6 && await ph.locator("#pad .he-pbtn", { hasText: "Raise" }).count()) { await ph.locator("#pad .he-pbtn", { hasText: "Raise" }).tap({ timeout: 800 }).catch(() => {}); await shot(ph, "phone-raise", 60); return; }
      await (goes > 14 && goes % 3 === 0 && !await all.count() && k > 2 ? b.last() : await all.count() && goes > 14 ? all.first() : b.nth(1)).tap({ timeout: 800 }).catch(() => {});
    }));
    await tv.waitForTimeout(30);
  }
  check(await tv.locator(".result").count(), `the party of ${n} did not finish`); await shot(tv, `${T}result`, 900); console.log(`party of ${n} (${code}): ${goes} goes, ${most} in the kennels at once`);
  await Promise.all([ctx, ...phones.map((p) => p.context())].map((c) => c.close()));
}
async function shapes() {
  await Promise.all([[1280, 720], [1280, 800], [1024, 768], [2560, 1080], [1920, 1080], [844, 390]].map(async ([width, height]) => {
    const small = height < 500, ctx = await browser.newContext({ viewport: { width, height }, ...(small ? { hasTouch: true, isMobile: true } : {}) }); await fast(ctx, 4); const p = await ctx.newPage(); watch(p, `${width}x${height}`);
    await p.goto(`${base}/app/?nobrief&nowelcome#/holdem`); await p.locator(".lobby-start").click(); await film(p, `${width}x${height}`); await p.locator(".dh-b").first().waitFor({ timeout: 25_000 }); if (!small) await fits(p, `${width}x${height}`); await shot(p, `shape-${width}x${height}`, 100); await p.locator(".dh-b").nth(1).click({ timeout: 5_000 }); await p.waitForTimeout(700); await p.locator(".dh-b").first().waitFor({ timeout: 25_000 }).catch(() => {});
    if (!small) await fits(p, `${width}x${height}`); await ctx.close();
  })); console.log("shapes looked at");
}
await Promise.all([(!only || only === "solo") && solo(), (!only || only === "party") && group(N), (!only || only === "shapes") && shapes()].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("The Doghouse: all good");
