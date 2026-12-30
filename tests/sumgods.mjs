// Sum of the Gods: plays it alone and with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/sumgods.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|shapes|s43|wide|lphone] [phones, 1 to 8] [3]   3 = only the last round, the gods' challenges
import { createRequire } from "node:module";
import { reach, work, PLATES } from "../site/js/lib/sums.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), late = process.argv[6] === "3", home = `${base}/app/?nobrief&nowelcome${late ? "&sg=gym,riddles,flood,hearts" : "&sg=zeus,brave,gym,riddles,flood,hearts"}#/sum-of-the-gods`, errors = [], K = 2.5;
const check = (ok, what) => { if (!ok) errors.push(what); };
const browser = await chromium.launch();
const fast = (ctx) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, K);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); p.on("response", (r) => r.status() === 404 && !/api\/here/.test(r.url()) && errors.push(`${who}: missing ${r.url()}`)); };
const taken = new Set(), shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
const num = (t) => +(t || "").replace(/[^\d]/g, "");
/** The right answer to a sum as it is written on the screen. */
const solve = (q) => { let m; if ((m = /^(\d+)% of (\d+)$/.exec(q))) return m[1] * m[2] / 100; if ((m = /^(\d+)² \+ (\d+)²$/.exec(q))) return m[1] ** 2 + m[2] ** 2; const t = q.split(" "); let v = +t[0]; for (let i = 1; i < t.length; i += 2) v = work(v, t[i], +t[i + 1]); return v; };
/** Press the blocks and signs for these steps. */
async function press(p, steps) {
  for (const [a, op, b] of steps) for (const what of [a, op, b]) await p.evaluate(({ what }) => {
    const pad = document.querySelector(".sg-pad"), find = [...pad.querySelectorAll(typeof what === "string" ? ".sg-op" : ".sg-blk:not(.gone)")], val = window._val ||= new Map();
    if (typeof what === "string") { window._op = what; return find.find((x) => x.textContent === what).click(); }
    const b = find.find((x) => !x.classList.contains("on") && (val.get(x) ?? +x.textContent.replace(/,/g, "")) === what) || find.find((x) => (val.get(x) ?? +x.textContent.replace(/,/g, "")) === what);
    if (window._first == null) { window._first = what; if (!b.classList.contains("on")) b.click(); }
    else { const w = { "+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, "÷": (a, b) => a / b }[window._op](window._first, what); b.click(); val.set(b, w); window._first = null; }
  }, { what });
}
const reset = (p) => p.evaluate(() => { window._val = new Map(); window._first = null; });
const nums = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].map((x) => +x.textContent.replace(/,/g, "")), sel);
const fits = (p) => p.evaluate(() => { const bad = [], rail = document.querySelector(".grail")?.getBoundingClientRect().top || innerHeight; for (const e of document.querySelectorAll(".sg-in, .sg-news, .sg-tab, .sg-blk, .sg-title, .sg-pad, .sg-keys, .sg-name, .sg-tag.on, .sg-god, .sg-plate, .sg-heart:not(.won), .sg-side, .sg-bubble, .sg-low .sg-slab")) { const r = e.getBoundingClientRect(); if (!r.width) continue; if (e.matches(".sg-in, .sg-tab") && !e.querySelector(".won") && e.scrollHeight > e.clientHeight + 3) bad.push(`spills: ${e.className} ${e.textContent.slice(0, 60)}`); if (e.matches(".sg-in, .sg-tab") && e.scrollWidth > e.clientWidth + 3) bad.push(`too wide: ${e.textContent.slice(0, 60)}`); if (r.left < -2 || r.right > innerWidth + 2) bad.push(`off the side: ${e.className} ${e.textContent.slice(0, 40)}`); if (r.bottom > rail + 3) bad.push(`under the bottom row: ${e.className} ${e.textContent.slice(0, 40)}`); } return bad; });

/** Which plates make this weight. */
const plates = (target) => { for (let m = 1; m < 128; m++) { const on = PLATES.map((_, i) => i).filter((i) => m >> i & 1); if (on.reduce((s, i) => s + PLATES[i], 0) === target) return on; } };
/** The number that comes next: the same steps every time, the same times every time, or steps that grow. */
const next = (row) => { const [a, b, c, d] = row, x = b - a, y = c - b, z = d - c; if (x === y && y === z) return d + x; if (b * b === a * c && c * c === b * d) return d * d / c; if (c === a + b && d === b + c) return c + d; return z - y === y - x ? d + 2 * z - y : d + z * z / y; };
/** The hearts on the board: [place, number]. */
const board = (p) => p.evaluate(() => [...document.querySelectorAll(".sg-heart")].map((e, i) => [i, +e.textContent, !e.matches(".gone, .won")]).filter((x) => x[2]));
const tap = (p, sel, i) => p.evaluate(([s, i]) => document.querySelectorAll(s)[i]?.click(), [sel, i]);
/** The intro film before the first game, or the winner's film: is it the right one, and does Skip end it. */
async function film(p, name, label) { const f = p.locator(".film:not(.out)"); await f.waitFor({ timeout: 25_000 }); check(await f.getAttribute("aria-label") === label, `${name}: the wrong film`); await shot(p, name, 2500); await p.locator(".film-skip").click(); await p.waitForFunction(() => !document.querySelector(".film:not(.out)")); }
const INTRO = "The Sum of the Gods intro film", WIN = "The winner's film", films = new Set();

async function solo(name = "solo", viewport = { width: 1600, height: 900 }, opts = {}) {
  const ctx = await browser.newContext({ viewport, ...opts }); await fast(ctx); const p = await ctx.newPage(); watch(p, name);
  await p.goto(home); await p.locator(".lobby-start").waitFor(); if (name === "solo") await shot(p, "solo-lobby", 500); await p.locator(".lobby-start").click(); await film(p, `${name}-film`, INTRO);
  const end = Date.now() + 240_000; let zeus = 0, brave = 0, want = 0, lifts = 0, riddles = 0, dives = 0, pairs = 0, told = "", last = "";
  while (Date.now() < end) {
    const s = await p.evaluate(() => ({ title: !!document.querySelector(".sg-title"), pad: !!document.querySelector(".sg-pad .sg-blk:not(:disabled)"), god: document.querySelector(".sg-stage")?.dataset.god || "", rule: !!document.querySelector(".sg-low.rule"), lift: !!document.querySelector(".sg-rack .sg-plate:not(:disabled)") && +document.querySelector(".sg-side .sg-want").textContent, seq: document.querySelector(".sg-side .sg-seq")?.firstChild?.textContent || "", hearts: !!document.querySelector("button.sg-heart:not(:disabled)"), tabs: !!document.querySelector("button.sg-tab"), keys: !!document.querySelector(".sg-key:not(:disabled)"), sum: document.querySelector(".sg-ask")?.firstChild?.textContent, target: document.querySelector(".sg-want")?.textContent, news: document.querySelector(".sg-news")?.textContent || "", big: document.querySelector(".sg-board .sg-big")?.textContent || "", over: !!document.querySelector(".result"), film: !!document.querySelector(".film:not(.out)"), ending: !!document.querySelector(".sg-stage.ending") }));
    if (s.over) break; if (s.film) { await film(p, `${name}-win-film`, WIN); films.add(name); continue; } (await fits(p).catch(() => [])).forEach((b) => check(false, `${name}: ${b}`));
    if (s.title) { await shot(p, `${name}-title${zeus ? (brave ? 3 : 2) : 1}`, 500); await p.keyboard.press("Enter"); }
    else if (s.pad && s.target !== last) {
      last = s.target; zeus++; await reset(p); const how = reach(await nums(p, ".sg-pad .sg-blk"), { cap: 1200 }).get(+s.target); check(how, `no way to make ${s.target}`);
      if (zeus === 2) { await press(p, how.slice(0, 1)); await shot(p, `${name}-zeus`, 200); await p.locator(".sg-undo").click(); await p.locator(".sg-undo").click().catch(() => {}); await reset(p); }
      if (zeus !== 3) { await press(p, how); await p.locator(".sg-pad .sg-go").click(); want += 300; await shot(p, `${name}-zeus-right`, 900); } else { await press(p, how.slice(0, 1)); await p.locator(".sg-pad .sg-go").click(); await p.waitForTimeout(700); await shot(p, `${name}-zeus-wrong`); await p.waitForFunction(() => document.querySelector(".sg-p").matches(".scored"), null, { timeout: 6000 }).catch(() => {}); want = num(await p.locator(".sg-n").first().textContent()); }
    } else if (s.tabs) { await shot(p, `${name}-pick`, 200); await p.locator("button.sg-tab").nth(brave % 3).click(); brave++; await p.waitForTimeout(60); }
    else if (s.keys && s.sum) { const a = solve(s.sum.replace(/ = $/, "")); if (brave === 3) await shot(p, `${name}-sum`, 100); await p.keyboard.type(String(brave === 4 ? a + 1 : a)); if (brave === 2) await shot(p, `${name}-typed`); await p.locator(".sg-keys .sg-go").click(); want += brave === 4 ? -200 : [100, 200, 300][(brave - 1) % 3]; await p.waitForTimeout(900); if (brave === 4) await shot(p, `${name}-sum-wrong`); }
    else if (s.lift) { const how = plates(s.lift), ok = lifts !== 1; if (!lifts) { await tap(p, ".sg-rack .sg-plate", how[0]); await shot(p, `${name}-gym`, 300); await tap(p, ".sg-rack .sg-plate", how[0]); } for (const i of ok ? how : how.slice(1)) await tap(p, ".sg-rack .sg-plate", i); await p.locator(".sg-rack .sg-go").click(); lifts++; if (ok) want += 100; await shot(p, `${name}-gym-${ok ? "up" : "down"}`, 450); await p.waitForTimeout(500); }
    else if (s.god === "athena" && s.keys && /, $/.test(s.seq)) { const ok = riddles !== 2, a = next(s.seq.split(", ").slice(0, 4).map(Number)) + (ok ? 0 : 1); if (!riddles) await shot(p, `${name}-riddle`, 200); await p.keyboard.type(String(a)); await p.locator(".sg-keys .sg-go").click(); riddles++; if (ok) want += 100; await shot(p, `${name}-riddle-${ok ? "right" : "wrong"}`, 450); await p.waitForTimeout(500); }
    else if (s.god === "poseidon" && s.keys && / = $/.test(s.seq)) { const a = solve(s.seq.replace(/ = $/, "")); if (dives < 9) { await p.keyboard.type(String(dives === 2 ? a + 1 : a)); await p.locator(".sg-keys .sg-go").click(); dives++; if (dives === 3) await shot(p, `${name}-flood`, 200); if (dives === 9) want += 8 * 20 + 200; await p.waitForTimeout(350); } else await shot(p, `${name}-flood-late`, 5000); }
    else if (s.hearts) { const l = await board(p), bad = pairs === 2 && !taken.has(`${name}-sulk`); if (!pairs) await shot(p, `${name}-hearts`, 400); const [i, a] = l[0] || [], m = l.find((x) => x[1] === 100 - a), o = l.find((x) => x[1] !== 100 - a && x[1] !== a); if (bad && o) { taken.add(`${name}-sulk`); await tap(p, ".sg-heart", i); await tap(p, ".sg-heart", o[0]); await shot(p, `${name}-hearts-bad`, 150); } else if (m) { await tap(p, ".sg-heart", i); if (pairs === 1) await shot(p, `${name}-hearts-one`); await tap(p, ".sg-heart", m[0]); pairs++; want += 50; await shot(p, `${name}-hearts-pair`, 150); } await p.waitForTimeout(300); }
    else if (s.ending) { await shot(p, `${name}-end`, 900); await p.keyboard.press("Enter"); }
    else if (s.god && s.rule && s.god !== told) { told = s.god; await shot(p, `${name}-meet-${s.god}`, 500); }
    else if (s.news || s.big) await p.keyboard.press("Enter");
    await p.waitForTimeout(40);
  }
  check(await p.locator(".result").count(), `${name} did not finish`); check(films.has(name), `${name}: no winner's film`); await shot(p, `${name}-result`, 900);
  const score = await p.evaluate(() => Math.max(0, ...[...document.querySelectorAll(".result .scoreboard:not(.hiscores) td:last-child")].map((c) => +c.textContent.replace(/\D/g, "")))); check(late || (zeus === 3 && brave === 5), `${name}: ${zeus} numbers and ${brave} sums`); check(lifts === 3 && riddles === 4 && dives === 9 && pairs > 1, `${name}: ${lifts} lifts, ${riddles} riddles, ${dives} dives, ${pairs} couples`); const rivals = await p.evaluate(() => new Set([...document.querySelectorAll(".result .scoreboard:not(.hiscores) tr")].map((r) => r.textContent)).size); check(rivals === 4, `${name}: ${rivals} players on the end page, not 4`); check(score > 0, `${name}: nobody scored`);
  console.log(`${name}: ${zeus} numbers, ${brave} sums, ${pairs} couples, ${score} points`); await ctx.close();
}

async function group(viewport = { width: 1600, height: 900 }, T = `tv${N}-`) {
  const ctx = await browser.newContext({ viewport }); await fast(ctx); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name, i) => {
    const c = await browser.newContext({ ...devices[i === 1 ? "iPhone SE" : i === 2 ? "iPhone 13 landscape" : "iPhone 13"] }); await fast(c); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click();
    await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph;
  }));
  await tv.goto(home); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click(); await film(tv, `${T}film`, INTRO);
  const end = Date.now() + 270_000, saw = new Set(), sent = phones.map(() => ""), counts = { zeus: 0, sum: 0, lift: 0, riddle: 0, dive: 0, pair: 0 };
  let busy = true;
  const player = async (ph, i) => { const id = ["", "se-", "side-"][i] ?? "x"; while (busy) {
    const s = await ph.evaluate(() => ({ target: document.querySelector(".sgp-want b")?.textContent, pad: !!document.querySelector(".sg-pad .sg-blk:not(:disabled)"), lift: !!document.querySelector(".sg-rack .sg-plate:not(:disabled)"), long: !!document.querySelector(".sgp-top.long"), quick: !!document.querySelector(".sgp-top.quick"), hearts: !!document.querySelector(".sg-heart:not(:disabled)"), tabs: !!document.querySelector(".sgp-tabs"), hit: !!document.querySelector(".sg-tab.hit"), sum: document.querySelector(".sgp-sum")?.textContent, keys: !!document.querySelector(".sg-key:not(:disabled)"), page: document.querySelector(".sgp-big")?.textContent || "", wide: document.documentElement.scrollWidth > innerWidth + 1, low: [...document.querySelectorAll(".sg-go, .sgp-line, .sg-tab, .sgp-by, .sgp-note, .sg-heart, .sg-plate")].some((e) => { const r = e.getBoundingClientRect(); return r.width && r.bottom > innerHeight; }) })).catch(() => null); if (!s) return;
    check(!s.wide, `phone ${i} scrolls sideways`); check(!s.low, `phone ${i}: the bottom is off the screen`);
    if (s.page) { saw.add(s.page); if (i < 3 && /Bang|Hercules|Perfect|Close|Way|Right|Wrong|rule|won/.test(s.page)) await shot(ph, `phone-${id}${s.page.split(" ")[0].toLowerCase().replace(/\W/g, "")}`, 200); }
    if (s.lift) { const how = plates(+s.target); for (const k of i % 4 === 3 ? how.slice(1) : how) await tap(ph, ".sg-plate", k); if (i < 3) await shot(ph, `phone-${id}gym`, 150); if (i === 0) counts.lift++; await ph.locator(".sg-go").click({ timeout: 800 }).catch(() => {}); }
    else if (s.long && s.keys && sent[i] !== s.sum) { sent[i] = s.sum; if (i === 0) counts.riddle++; for (const d of String(next(s.sum.split(", ").slice(0, 4).map(Number)) + (i % 4 === 2 ? 1 : 0))) await tap(ph, `.k${d}`, 0); if (i < 3) await shot(ph, `phone-${id}riddle`, 100); await ph.locator(".sg-go").click({ timeout: 800 }).catch(() => {}); }
    else if (s.quick && s.keys && s.sum) { await ph.waitForTimeout(500 + i * 260); const a = solve(s.sum.replace(/ =$/, "")); for (const d of String(i % 5 === 1 && Math.random() < .5 ? a + 1 : a)) await tap(ph, `.k${d}`, 0); if (i < 3) await shot(ph, `phone-${id}flood`); await tap(ph, ".sg-keys .sg-go", 0); if (i < 3) await shot(ph, `phone-${id}flood2`, 120); counts.dive++; }
    else if (s.quick) await ph.waitForTimeout(100);
    else if (s.hearts) { await ph.waitForTimeout(300 + i * 240); const l = await board(ph), [k, a] = l[i % (l.length || 1)] || [], m = l.find((x) => (i === 1 && !taken.has("sulk") ? x[1] !== 100 - a && x[1] !== a : x[1] === 100 - a)); if (m) { if (i === 1) taken.add("sulk"); await tap(ph, ".sg-heart", k); if (i < 3) await shot(ph, `phone-${id}hearts`, 100); await tap(ph, ".sg-heart", m[0]); if (i < 3) await shot(ph, `phone-${id}hearts2`, 250); counts.pair++; } }
    else if (s.pad && sent[i] !== s.target) { sent[i] = s.target; await reset(ph); const how = reach(await nums(ph, ".sg-blk"), { cap: 1200 }).get(+s.target); if (i < 3) { await press(ph, how.slice(0, 1)); await shot(ph, `phone-${id}zeus`, 150); await press(ph, how.slice(1)); } else await press(ph, how.slice(0, i > 5 ? 1 : how.length - (i % 2))); if (i === 0) counts.zeus++; if (i !== 7) await ph.locator(".sg-go").click({ timeout: 800 }).catch(() => {}); }
    else if (s.tabs && !s.hit) { if (i < 3) await shot(ph, `phone-${id}pick`, 150); await ph.locator(".sg-tab").nth((i + counts.sum) % 3).click({ timeout: 800 }).catch(() => {}); }
    else if (s.keys && s.sum && sent[i] !== s.sum) { sent[i] = s.sum; if (i === 0) counts.sum++; for (const d of String(solve(s.sum) + (i % 4 === 3 ? 1 : 0))) await ph.locator(`.k${d}`).click({ timeout: 800 }).catch(() => {}); if (i < 3) await shot(ph, `phone-${id}sum`, 100); await ph.locator(".sg-go").click({ timeout: 800 }).catch(() => {}); }
    await ph.waitForTimeout(60);
  } };
  const playing = phones.map(player); let ranksSeen = 0;
  while (Date.now() < end) {
    const t = await tv.evaluate(() => ({ title: document.querySelector(".sg-title.ranks") ? "Leaderboard" : document.querySelector(".sg-title")?.textContent || "", round: [...document.querySelectorAll(".sg-low")][0]?.className || "", news: document.querySelector(".sg-news")?.textContent || "", big: document.querySelector(".sg-board .sg-big")?.textContent || "", moved: !!document.querySelector(".sg-p > .sg-pop"), over: !!document.querySelector(".result"), film: !!document.querySelector(".film:not(.out)"), god: document.querySelector(".sg-stage.trial")?.dataset.god || "", ending: !!document.querySelector(".sg-stage.ending"), at: document.querySelector(".sg-stage")?.dataset.at }));
    if (t.over) break; if (t.film) { await film(tv, `${T}win-film`, WIN); films.add(T); continue; } (await fits(tv).catch(() => [])).forEach((b) => check(false, `TV: ${b}`));
    if (/^Leader/.test(t.title)) { // the carved leaderboard: a row each, everything cut and downloaded
      const l = await tv.evaluate(() => ({ rows: document.querySelectorAll(".sg-rank canvas").length, blank: [...document.querySelectorAll(".sg-rank canvas")].filter((c) => !c.getContext("2d").getImageData(0, 0, c.width, c.height).data.some((v) => v)).length, lost: [...document.querySelectorAll(".sg-title.ranks img")].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src) })); ranksSeen++;
      check(l.rows === N && !l.blank && !l.lost.length, `the leaderboard: ${JSON.stringify(l)}`);
    }
    if (t.title) { await shot(tv, `${T}title${t.title.slice(0, 9)}`, /^Leader/.test(t.title) ? 2400 : 700); await tv.keyboard.press("Enter"); }
    else if (t.ending) await shot(tv, T + "end", 900);
    else if (t.god) { const k = /rule/.test(t.round) ? "meet" : /news/.test(t.round) ? (t.moved ? "won" : "news") : /trial/.test(t.round) ? "play" : ""; if (k) await shot(tv, `${T}${t.god}-${k}`, k === "play" ? 1800 : 500); if (t.god === "poseidon" && k === "play" && !taken.has("late")) { taken.add("late"); await tv.waitForTimeout(8000); await shot(tv, `${T}poseidon-late`); } if (t.god === "aphrodite" && k === "play") await shot(tv, `${T}aphrodite-late`, 1500); }
    else if (t.news && t.moved) await shot(tv, T + "zeus-news", 120); else if (/blocks/.test(t.round)) await shot(tv, T + "zeus", 300);
    else if (t.big && t.moved) await shot(tv, T + "brave-news", 120); else if (/tabs/.test(t.round)) await shot(tv, T + "brave", 200);
    if ((t.news || t.big || /rule/.test(t.round)) && !t.moved && !t.ending && (late || taken.has(T + "brave-news"))) await tv.keyboard.press("Enter");
    await tv.waitForTimeout(30);
  }
  busy = false; await Promise.all(playing); check(await tv.locator(".result").count(), "party did not finish"); check(late || ranksSeen, "no leaderboard between the rounds"); check(films.has(T), "party: no winner's film"); await shot(tv, T + "result", 1200);
  check(late || (counts.zeus === 3 && counts.sum === 5), `party: ${counts.zeus} numbers, ${counts.sum} sums`); check(counts.lift === 3 && counts.riddle === 4 && counts.dive > N * 3 && counts.pair > 3, `party: ${JSON.stringify(counts)}`); check([...saw].some((s) => /rule|won/.test(s)), "no ending on the phones");
  console.log(`party of ${N}: ${JSON.stringify(counts)}; phones said ${[...saw].join(", ")}`);
}
if (!only || only === "solo") await solo();
if (!only || only === "party") await group();
const SHAPES = { s43: [{ width: 1024, height: 768 }], wide: [{ width: 2200, height: 900 }], lphone: [{ width: 844, height: 390 }, { hasTouch: true, isMobile: true, deviceScaleFactor: 2 }] };
for (const k of Object.keys(SHAPES)) if (only === "shapes" || only === k) await solo(k, ...SHAPES[k]);
await browser.close();
if (errors.length) { console.error([...new Set(errors)].slice(0, 40).join("\n")); process.exit(1); }
console.log("Sum of the Gods: all good");
