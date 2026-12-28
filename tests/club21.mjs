// Blackjack: Club 21. Plays solo and parties with phones through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/club21.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|shapes] [phones, 2 to 8]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); };
const browser = await chromium.launch();
const fast = (ctx, k) => ctx.addInitScript((k) => {
  localStorage.setItem("gamesroom:adult", "1");
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }).catch(() => {}); } };
/** Anything over the edge, under the bottom row, or on top of something it shouldn't cover. */
const fits = async (p, who) => check(...await p.evaluate((who) => {
  const bad = [], tabs = [...document.querySelectorAll(".vp-tab")].map((e) => e.getBoundingClientRect()); if (!tabs.length) return [true, ""];
  const box = (s) => [...document.querySelectorAll(s)].map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width), hit = (a, b, m = 3) => a.left < b.right - m && b.left < a.right - m && a.top < b.bottom - m && b.top < a.bottom - m;
  for (const [e, r] of box(".vp-chip, .vp-tot, .vp-c .pc:not(.dealt), .vp-bet b, .vp-say, .vp-net b, .vp-burst b")) if (r.left < -1 || r.right > innerWidth + 1 || r.top < 40 || r.bottom > tabs[0].top + 4) bad.push(`out: ${e.className} ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
  const cards = [...document.querySelectorAll(".vp-seat")].map((s) => [...s.querySelectorAll(".pc:not(.dealt)")].map((e) => e.getBoundingClientRect()));
  cards.forEach((a, i) => cards.slice(i + 1).forEach((b) => a.some((x) => b.some((y) => hit(x, y, 6))) && bad.push("two players' cards touch")));
  const row = box(".vp-tx, .vp-go > *"); row.forEach(([, r], i) => { if (r.left < 0 || r.right > innerWidth) bad.push("a button is off the screen"); row.slice(i + 1).forEach(([, q]) => hit(r, q) && bad.push("buttons touch")); if (tabs.length === 1 && hit(r, tabs[0])) bad.push("a button is on the bill"); });
  for (const [e] of box(".vp-tab b, .vp-tab span")) if (e.scrollWidth > e.clientWidth + 1 && !/Longn/.test(e.textContent)) bad.push(`cut off: ${e.textContent}`);
  return [!bad.length, `${who}: ${[...new Set(bad)].join("; ")}`];
}, who));
const looks = async (p, T) => {
  if (await p.locator(".vp-burst b:not(.gold)").count()) await shot(p, `${T}out`, 90); if (await p.locator(".vp-burst .gold").count()) await shot(p, `${T}blackjack`, 60);
  if (await p.locator(".vp-split").count()) await shot(p, `${T}split`, 60); if (await p.locator(".vp-net .win").count()) await shot(p, `${T}result-win`, 120);
};

// the films play once before the first hand and once for the winner: press Skip
const skipFilm = (p, wait = 0) => { const b = p.locator(".film:not(.out) .film-skip"); return (wait ? b.waitFor({ timeout: wait }) : Promise.resolve()).then(async () => { if (await b.count()) { films++; await b.click({ timeout: 1500 }).catch(() => {}); } }).catch(() => {}); };
let films = 0;
async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 4); const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/?nobrief&nowelcome#/blackjack`); await p.locator(".lobby-start").waitFor(); check(!await p.evaluate(() => document.body.dataset.felt), "the lobby should keep its usual look");
  await p.locator(".lobby-start").click(); await skipFilm(p, 15_000); await p.locator(".bj-chip").first().waitFor({ timeout: 15_000 }); await shot(p, "solo-bet", 100); let goes = 0, bets = 0; const end = Date.now() + 100_000;
  while (Date.now() < end && !await p.locator(".result").count()) {
    await skipFilm(p);
    await fits(p, "solo"); await looks(p, "solo-");
    if (await p.locator(".bj-chip").count()) { const chip = p.locator(".bj-chip:not(:disabled)"); for (const i of [2, 3, 1]) await chip.nth(Math.min(i, await chip.count() - 1)).click({ timeout: 800 }).catch(() => {}); await shot(p, "solo-bet2"); bets++; await p.locator(".vp-b.on").click({ timeout: 800 }).catch(() => {}); await p.locator(".bj-chip").first().waitFor({ state: "detached", timeout: 3000 }).catch(() => {}); }
    const b = p.locator(".vp-go .vp-b:not(:disabled)"); if (await p.locator(".vp-clock").count()) { await shot(p, "solo-go", 50); goes++; const split = b.filter({ hasText: "Split" }); await (await split.count() ? split : b.nth(goes % 3 ? 0 : 1)).click({ timeout: 600 }).catch(() => {}); }
    await p.waitForTimeout(40);
  }
  check(await p.locator(".result").count(), "solo did not finish"); check(bets === 10, `solo: ${bets} hands, not 10`); await shot(p, "solo-end", 700); console.log(`solo: ${bets} hands, ${goes} goes`); await ctx.close();
}

async function group(n) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 4); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const NAMES = ["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, n), phones = await Promise.all(NAMES.map(async (name, i) => {
    const c = await browser.newContext(devices[i === 1 ? "iPhone 13 landscape" : "iPhone 13"]); await fast(c, 4); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); return ph;
  }));
  await tv.goto(`${base}/?nobrief&nowelcome#/blackjack`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click(); await skipFilm(tv, 15_000); check(films, "the intro film should play");
  const T = `tv${n}-`, end = Date.now() + 200_000; let goes = 0, bets = 0, won = 0; await tv.locator(".vp-tab").nth(n - 1).waitFor({ timeout: 15_000 });
  while (Date.now() < end && !await tv.locator(".result").count()) {
    if (await tv.locator(".film:not(.out)").count()) { won ||= await tv.locator(".film:not(.out)").count(); await tv.waitForTimeout(900); await shot(tv, `${T}film`, 0); if (phones[0]) await shot(phones[0], "phone-film", 0); } await skipFilm(tv);
    await fits(tv, `TV of ${n}`); await looks(tv, T);
    if (await tv.locator(".vp-net .in").count() > n / 2) await shot(tv, `${T}bets`); if (await tv.locator(".vp-tots .vp-tot").count() >= n && !await tv.locator(".vp-net b").count()) await shot(tv, `${T}play`, 60);
    await Promise.all(phones.map(async (ph, i) => {
      const side = i === 1 ? "phone-side-" : i === 0 ? "phone-" : ""; if (!side && i > n) return;
      const snap = (name) => side && shot(ph, side + name, 60);
      if (await ph.locator(".bj-prack").count()) { const c = ph.locator(".bj-prack button:not(:disabled)"), k = await c.count(); if (k) await c.nth((i + bets) % Math.min(4, k)).tap({ timeout: 600 }).catch(() => {}); await ph.waitForTimeout(60); await snap("bet"); bets++; await ph.getByRole("button", { name: "Deal me in" }).tap({ timeout: 600 }).catch(() => {}); return; }
      if (await ph.locator(".bj-felt").count()) { await snap("go"); goes++; const s = ph.getByRole("button", { name: "Split" }); await (await s.isEnabled().catch(() => false) ? s : ph.getByRole("button", { name: goes % 3 ? "Hit" : "Stand" })).tap({ timeout: 600 }).catch(() => {}); return; }
      if (await ph.locator(".bj-big").count()) await snap("result"); else if (await ph.locator(".bj-hands").count()) await snap("wait");
    }));
    await tv.waitForTimeout(30);
  }
  check(await tv.locator(".result").count(), `the party of ${n} did not finish`); check(won || films > 1, "the winner film should play"); await shot(tv, `${T}end`, 900); console.log(`party of ${n} (${code}): ${bets} bets, ${goes} goes`);
  await Promise.all([ctx, ...phones.map((p) => p.context())].map((c) => c.close()));
}
async function shapes() {
  await Promise.all([[1280, 720], [1280, 800], [1024, 768], [2560, 1080], [1920, 1080], [844, 390]].map(async ([width, height]) => {
    const small = height < 500, ctx = await browser.newContext({ viewport: { width, height }, ...(small ? { hasTouch: true, isMobile: true } : {}) }); await fast(ctx, 3); const p = await ctx.newPage(); watch(p, `${width}x${height}`);
    await p.goto(`${base}/?nobrief&nowelcome#/blackjack`); await p.locator(".lobby-start").click(); await skipFilm(p, 15_000); await p.locator(".bj-chip").nth(2).click({ timeout: 25_000 }); if (!small) await fits(p, `${width}x${height}`);
    await p.locator(".vp-b.on").click(); await p.locator(".vp-clock, .vp-net b").first().waitFor({ timeout: 25_000 }); if (!small) await fits(p, `${width}x${height}`); await shot(p, `shape-${width}x${height}`, 100); await ctx.close();
  })); console.log("shapes looked at");
}
await Promise.all([(!only || only === "solo") && solo(), (!only || only === "party") && group(N), (!only || only === "shapes") && shapes()].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Club 21: all good");
