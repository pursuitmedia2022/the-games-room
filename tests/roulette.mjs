// Roulette, "From Above". Plays solo and parties with phones through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/roulette.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|shapes] [phones, 2 to 8] [spins]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), SPINS = +(process.argv[6] || 10), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); }, num = (t) => +(t || "").replace(/−/g, "-").replace(/[^\d-]/g, "");
const RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
/** What a bet pays, worked out here on its own: 35 to 1 on a number, 2 to 1 on a column or dozen, evens on the rest. */
const pays = (id, n) => { const k = +id.slice(1); if (id[0] === "n") return n === k ? 35 : -1; if (/^c\d/.test(id)) return n && n % 3 === k % 3 ? 2 : -1; if (/^d\d/.test(id)) return n && Math.ceil(n / 12) === k ? 2 : -1; const red = RED.includes(n); return n && { red, black: !red, even: n % 2 === 0, odd: n % 2 === 1, low: n < 19, high: n > 18 }[id] ? 1 : -1; };
const browser = await chromium.launch();
const fast = (ctx, k) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate, ra = window.requestAnimationFrame;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a); window.requestAnimationFrame = (fn) => ra(() => fn(performance.now()));
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); p.on("response", (r) => r.status() === 404 && /roulette/.test(r.url()) && errors.push(`${who}: missing ${r.url()}`)); };
const taken = new Set(), shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
/** The intro film before the first bets: it comes on, and Skip ends it. */
const film = async (p, name) => { const f = p.locator(".film:not(.out)"); await f.waitFor({ timeout: 25_000 }); check(await f.getAttribute("aria-label") === "The Roulette intro film", `${name}: the wrong film`); await shot(p, `${name}-film`, 900); await f.locator(".film-skip").click(); await f.waitFor({ state: "detached" }); };
/** The winner's film before the final scores, for somebody who is up. */
const winner = async (p, name, due) => { if (!due) return; const f = p.locator('.film[aria-label="The winner\'s film"]:not(.out)'); await f.waitFor({ timeout: 25_000 }); await shot(p, `${name}-win-film`, 900); console.log(`${name}: the winner's film played`); await p.locator(".film-skip").click({ timeout: 5000 }).catch(() => {}); await f.waitFor({ state: "detached", timeout: 12_000 }).catch(() => {}); };
/** Anything off the screen, over something else, or cut off. */
const fits = async (p, who) => { await p.waitForFunction(() => document.querySelector("#rt").dataset.view !== "win" || getComputedStyle(document.querySelector(".rt-gaston")).opacity === "0", null, { timeout: 5000 }); const bad = await p.evaluate(() => {
  const bad = [], view = document.querySelector("#rt").dataset.view, seen = [...document.querySelectorAll(`.rt-${view} :is(.rt-p, .rt-tile, .rt-call, .rt-who, .rt-tools, .rt-clock:not(.off), .rt-hist, .rt-next .btn), .rt-top, .rt-say, .rt-gaston`)].filter((e) => getComputedStyle(e).opacity !== "0" && e.getBoundingClientRect().width), box = (e) => e.getBoundingClientRect(), say = (e) => `${e.className} "${e.textContent.slice(0, 24)}"`;
  for (const e of seen) { const r = box(e); if (r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) bad.push(`off the screen: ${say(e)}`); }
  for (const [i, a] of seen.entries()) for (const b of seen.slice(i + 1)) { if (a.contains(b) || b.contains(a)) continue; const r = box(a), q = box(b); if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 3 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 3) bad.push(`${say(a)} is over ${say(b)}`); }
  for (const e of document.querySelectorAll(`.rt-${view} .rt-p b`)) if (e.scrollWidth > e.clientWidth + 1 && !/Longn/.test(e.textContent)) bad.push(`cut off: ${e.textContent}`);
  const plates = [...document.querySelectorAll(`.rt-${view} .rt-strip .rt-p`)]; for (const e of plates) if (e.firstChild.nextSibling.scrollWidth > e.clientWidth - 72) bad.push(`too long: ${e.textContent}`);
  return bad;
}); check(!bad.length, `${who}: ${bad.join("; ")}`); };

const ME = '.rt-p:not([data-pid^="cpu"])'; // the person at the TV, among the computer players
async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 5); const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/?nobrief&nowelcome#/roulette`); await p.locator(".lobby-start").waitFor(); await shot(p, "solo-lobby", 400); await p.locator(".lobby-start").click(); await film(p, "solo"); let have = 1000, spins = 0; const all = ["n17", "n0", "n36", "n1", "red", "black", "even", "odd", "low", "high", "d1", "d2", "d3", "c1", "c2", "c3"];
  for (; spins < SPINS && have >= 10; spins++) {
    await p.locator(".rt-spot").first().waitFor({ timeout: 15_000 }); check(await p.locator(".rt-spot").count() === 49, "there should be 49 places to bet"); check(num((await p.locator(".rt-bet " + ME).locator("em").first().textContent())) === have, `spin ${spins}: ${have} chips expected`);
    const bets = {}, v = [10, 25, 50, 100][spins % 4]; if (v <= have) await p.locator(".rt-value").nth(spins % 4).click(); const chip = v <= have ? v : 10; if (chip !== v) await p.locator(".rt-value").first().click();
    const put = spins === 0 ? all.concat("n17", "n17") : [`n${(spins * 7) % 37}`, all[spins % 16], all[(spins + 5) % 16]]; let on = 0;
    for (const id of put) { if (on + chip > have) break; const b = p.locator(`.rt-spot[data-id="${id}"]`); if (spins % 2) { await b.focus(); await p.keyboard.press("Enter"); } else await b.click(); bets[id] = (bets[id] || 0) + chip; on += chip; }
    check(num((await p.locator(".rt-bet " + ME).locator("div > span").first().textContent()).split("bet")[1]) === on, `spin ${spins}: ${on} should be on the table`); await shot(p, "solo-bets", 500); if (!spins) await fits(p, "solo betting");
    await p.locator(".rt-btn", { hasText: "Spin" }).click(); if (!spins) { await shot(p, "solo-spin", 700); await fits(p, "solo spin"); await shot(p, "solo-landed", 420); } await p.locator(".rt-next .btn").waitFor({ timeout: 15_000 });
    const n = num(await p.locator(".rt-tile").textContent()), net = Object.entries(bets).reduce((t, [id, amt]) => t + amt * pays(id, n), 0); have += net; await p.waitForTimeout(800); const line = await p.locator(".rt-win " + ME).locator("em").textContent();
    check(num(line) === net && await p.locator(".rt-win .rt-strip .rt-p").count() > 1, `spin ${spins}, ${n}: should be ${net}, it says "${line}"`); await shot(p, net > 0 ? "solo-won" : "solo-lost", 200); await fits(p, "solo result"); await p.locator(".rt-next .btn").click();
  }
  if (spins === 10 || have < 10) { await winner(p, "solo", true); await p.locator(".result").waitFor({ timeout: 9000 }); await shot(p, "solo-result", 700); check(await p.locator(".result .scoreboard:not(.hiscores) tr").count() === 4, "there should be four players on the end page"); check(await p.locator(".result .scoreboard:not(.hiscores) tr", { hasText: "Player 1" }).first().textContent().then((t) => t.replace(/\D/g, "").endsWith(String(have))), `the end page should say ${have}`); } console.log(`solo: ${spins} spins, ${have} chips`); await ctx.close();
}

async function group(n) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 3); const tv = await ctx.newPage(); tv.setDefaultTimeout(9000); watch(tv, "TV"); await tv.goto(`${base}/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const NAMES = ["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, n), phones = await Promise.all(NAMES.map(async (name) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }), ph = await c.newPage(); watch(ph, name); await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); return ph; }));
  await tv.goto(`${base}/?nobrief&nowelcome#/roulette`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click(); await film(tv, `tv${n}`); const T = `tv${n}-`, have = Object.fromEntries(NAMES.map((x) => [x, 1000])), OUT = ["red", "black", "odd", "even", "high", "low", "d1", "d2", "d3", "c1", "c2", "c3"]; let spins = 0;
  for (; spins < SPINS; spins++) {
    const bets = NAMES.map((_, i) => (spins === 1 ? ["n17", "red", "n0", "d2"] : [`n${(i * 5 + spins * 3 + 8) % 37}`, `n${(i * 11 + spins + 20) % 37}`, OUT[(i + spins) % 12], OUT[(i * 5 + spins + 3) % 12]])), on = {}; // on the second spin everybody bets on the same places
    await Promise.all(phones.map(async (ph, i) => { if (have[NAMES[i]] < 10) return; await ph.locator(".rl-pboard .rspot").first().waitFor({ timeout: 20_000 }); if (i === 1) await shot(ph, "phone-empty", 300); await ph.locator(".rl-pile").nth(1).tap(); on[NAMES[i]] = {}; let left = have[NAMES[i]]; for (const id of bets[i]) { if (left < 25) break; await ph.locator(`.rspot[data-id="${id}"]`).tap(); left -= 25; on[NAMES[i]][id] = (on[NAMES[i]][id] || 0) + 25; } if (i === 1) await shot(ph, "phone-bets", 400); }));
    await tv.waitForTimeout(400); await fits(tv, `TV of ${n}, betting`); await shot(tv, `${T}${spins === 1 ? "crowd" : "bets"}`);
    for (const [i, x] of NAMES.entries()) if (on[x]) { const said = num((await tv.locator(".rt-plates .rt-p").filter({ hasText: x.slice(0, 8) }).locator("span").last().textContent()).split("bet")[1]), want = Object.values(on[x]).reduce((a, b) => a + b, 0); check(said === want, `${x} bet ${want}, the TV says ${said} (phone ${i})`); }
    await Promise.all(phones.map((ph, i) => on[NAMES[i]] && ph.locator(".rl-pbtns .btn").last().tap())); await tv.locator('#rt[data-view="spin"]').waitFor({ timeout: 9000 }); await tv.waitForTimeout(900); await fits(tv, `TV of ${n}, spin`); await shot(tv, `${T}spin`); await shot(phones[0], "phone-watch");
    await tv.locator('#rt[data-view="win"] .rt-next .btn').waitFor({ timeout: 15_000 }); const wide = num(await tv.locator(".rt-tile").textContent()); await tv.waitForTimeout(900); await fits(tv, `TV of ${n}, result`); await shot(tv, `${T}win${spins}`);
    for (const x of NAMES) if (on[x]) { const net = Object.entries(on[x]).reduce((t, [id, amt]) => t + amt * pays(id, wide), 0); have[x] += net; const said = num(await tv.locator(".rt-win .rt-p").filter({ hasText: x.slice(0, 8) }).locator("em").textContent()); check(said === net, `${x} on ${wide}: should be ${net}, the TV says ${said}`); }
    await tv.locator(".rt-next .btn").click();
  }
  if (spins === 10) { await winner(tv, `tv${n}`, true); await tv.locator(".result").waitFor({ timeout: 9000 }); await shot(tv, `${T}result`, 900); } console.log(`party of ${n} (${code}): ${spins} spins`); await Promise.all([ctx, ...phones.map((p) => p.context())].map((c) => c.close()));
}
async function shapes() {
  await Promise.all([[1280, 720], [1280, 800], [1024, 768], [2560, 1080], [1920, 1080], [844, 390]].map(async ([width, height]) => {
    const name = `${width}x${height}`, small = height < 500, ctx = await browser.newContext({ viewport: { width, height }, ...(small ? { hasTouch: true, isMobile: true } : {}) }); await fast(ctx, 4); const p = await ctx.newPage(); watch(p, name);
    await p.goto(`${base}/?nobrief&nowelcome#/roulette`); await p.locator(".lobby-start").click(); await film(p, name); await p.locator(".rt-spot, .rl-board .rspot").first().waitFor({ timeout: 15_000 }); const big = await p.locator("#rt").count(); check(small || big, `${name}: no casino table`);
    for (const id of ["n17", "n32", "red"]) await p.locator(`:is(.rt-spot, .rl-board .rspot)[data-id="${id}"]`).click(); await p.waitForTimeout(300); if (big) await fits(p, name); await shot(p, `shape-${name}-bets`); if (!big) return ctx.close();
    await p.locator(".rt-btn", { hasText: "Spin" }).click(); await p.waitForTimeout(900); await fits(p, `${name} spin`); await shot(p, `shape-${name}-spin`); await p.locator(".rt-next .btn").waitFor({ timeout: 15_000 }); await p.waitForTimeout(900); await fits(p, `${name} result`); await shot(p, `shape-${name}-win`); await ctx.close();
  })); console.log("shapes looked at");
}
await Promise.all([(!only || only === "solo") && solo(), (!only || only === "party") && group(N), (!only || only === "shapes") && shapes()].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Roulette: all good");
