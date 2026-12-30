// Sum of the Gods, the bigger game (29 Dec 2026): plays the parts you name, alone at the TV or with phones. Run `npm run dev:nologin` first.
// Usage: node tests/godsmore.mjs http://127.0.0.1:8787 <shots-dir or -> <solo|s43|wide|lphone|party|draw> <parts, e.g. sun,arrows,floor,spa,bolt> [phones, 2 to 8]
import { createRequire } from "node:module";
import { work, reach } from "../site/js/lib/sums.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const [base = "http://127.0.0.1:8787", shotsAt = "-", mode = "solo", parts = "", n = "8"] = process.argv.slice(2), shots = shotsAt === "-" ? "" : shotsAt, N = +n, K = 2, errors = [], check = (ok, what) => { if (!ok) errors.push(what); };
const browser = await chromium.launch(), taken = new Map();
const fast = (ctx) => ctx.addInitScript((k) => { const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval; performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a); }, K);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); p.on("response", (r) => r.status() === 404 && !/api\/here/.test(r.url()) && errors.push(`${who}: missing ${r.url()}`)); };
const shot = async (p, name, most = 1) => { if (!shots) return; const k = taken.get(name) || 0; if (k >= most) return; taken.set(name, k + 1); await p.screenshot({ path: `${shots}/${mode}-${name}${k || ""}.png` }); };
const solve = (q) => { q = q.replace(/[=?\s]+$/, "").trim(); let m; if ((m = /^(\d+)% of (\d+)$/.exec(q))) return m[1] * m[2] / 100; if ((m = /^(\d+)² \+ (\d+)²$/.exec(q))) return m[1] ** 2 + m[2] ** 2; const t = q.split(" "); let v = +t[0]; for (let i = 1; i < t.length; i += 2) v = work(v, t[i], +t[i + 1]); return Number.isFinite(v) ? v : 7; };
/** Anything that hangs off the screen, lies under the bottom row, or is too big for its slab. */
const fits = (p) => p.evaluate(() => { const bad = [], rail = document.querySelector(".grail")?.getBoundingClientRect().top || innerHeight; if (document.querySelector(".sg-cut, .flyby, .arriving")) return bad;
  for (const e of document.querySelectorAll(".sg-in, .sg-pad, .sg-keys, .sg-name, .sg-tag.on, .sg-plank, .sg-bill, .sg-side, .sg-bubble.on, .sg-low .sg-slab, .sg-opt, .sg-news, .sg-medname, .sg-tally")) { const r = e.getBoundingClientRect(); if (!r.width || getComputedStyle(e).visibility === "hidden") continue; const t = `${e.className} "${e.textContent.slice(0, 50)}"`; if (e.matches(".sg-in, .sg-plank, .sg-opt, .sg-bill") && !e.matches(".sg-bill") && (e.scrollHeight > e.clientHeight + 3 || e.scrollWidth > e.clientWidth + 3)) bad.push(`spills: ${t}`); if (r.left < -2 || r.right > innerWidth + 2) bad.push(`off the side: ${t}`); if (r.bottom > rail + 4 && !e.closest(".melt, .zap")) bad.push(`under the bottom row: ${t}`); } return bad; });
/** Plays whatever pad is on the page, right about two times in three. */
async function answer(p, right = Math.random() < .7) {
  const s = await p.evaluate(() => { const pad = document.querySelector(".sg-ask2, .sg-keys, .sg-pad, .sg-rack"), txt = (q) => document.querySelector(q)?.textContent || ""; return { kind: pad?.className || "", off: !pad || !pad.querySelector("button:not(:disabled)"), sum: txt(".sgp-sum") || document.querySelector(".sg-ask")?.firstChild?.textContent || document.querySelector(".sg-seq")?.firstChild?.textContent || "", plat: !!document.querySelector("button.sg-plat:not(:disabled)"), tabs: !!document.querySelector("button.sg-tab"), heart: !!document.querySelector("button.sg-heart:not(:disabled)"), want: +(txt(".sg-side .sg-line em") || txt(".sgp-sum")).replace(/\D/g, ""), nums: [...document.querySelectorAll(".sg-ask2 .sg-opt")].map((e) => e.textContent), land: document.querySelector(".sg-land")?.textContent || "" }; });
  const tap = (sel, i = 0) => p.evaluate(([s, i]) => { const l = document.querySelectorAll(s); l[i]?.click(); }, [sel, i]), go = () => tap(".sg-ask2 .sg-go:not(:disabled), .sg-keys .sg-go:not(.sg-land)");
  if (s.plat) return tap("button.sg-plat", Math.floor(Math.random() * 5)); if (s.tabs) return tap("button.sg-tab", 1); if (s.heart) return; if (s.off) return;
  if (/k-choice/.test(s.kind)) return tap(".sg-ask2 .sg-opt", Math.floor(Math.random() * s.nums.length));
  if (/k-many/.test(s.kind)) { for (const i of [0, 3, 5]) await tap(".sg-ask2 .sg-opt", i); return go; }
  if (/k-three/.test(s.kind)) { for (const i of [5, 3, 1]) await tap(".sg-ask2 .sg-opt", i); return go; }
  if (/k-coins/.test(s.kind)) { let left = s.want; for (const [i, c] of [50, 20, 10, 5, 2, 1].entries()) while (left >= c) { left -= c; await tap(".sg-ask2 .sg-opt", i); } return go; }
  if (/k-signs/.test(s.kind)) { for (const i of [0, 1, 2]) await tap(".sg-ask2 .sg-op", i); return go; }
  if (/sg-keys/.test(s.kind)) { if (/ (200|400)/.test(s.land) && Math.random() < .5) return tap(".sg-land"); let v = solve(s.sum || "7"); if (!right) v += 1; for (const d of String(v)) await tap(`.sg-key.k${d}`); return go; }
}
const start = async (p) => { await p.goto(`${base}/app/?nobrief&nowelcome${parts ? `&sg=${parts}` : ""}#/sum-of-the-gods`); await p.locator(".lobby-start").waitFor(); await p.waitForTimeout(300); await p.locator(".lobby-start").click(); const f = p.locator(".film:not(.out)"); await f.waitFor({ timeout: 25_000 }); await p.locator(".film-skip").click(); };
/** Which part of the game the TV is in, for the names of the pictures. */
const where = (p) => p.evaluate(() => { const q = (s) => document.querySelector(s), st = q(".sg-stage"); return { over: !!q(".result"), film: !!q(".film:not(.out)"), title: !!q(".sg-title"), picks: q(".sg-picks") && document.querySelectorAll(".hit").length, cut: !!q(".sg-cut"), fly: q(".sg-fly")?.className.split(" ")[1] || "", arriving: !!q(".arriving"), name: (q(".sg-named")?.textContent || "columns").toLowerCase().replace(/\W+/g, "-").slice(0, 16), rule: !!q(".sg-low.rule"), done: !!q(".sg-tag.good, .sg-tag.bad, .sg-tag.gold"), pop: !!q(".sg-pop"), pad: !!q("button.sg-opt:not(:disabled), button.sg-key:not(:disabled), button.sg-op:not(:disabled), button.sg-plat:not(:disabled), button.sg-tab"), flock: !!q(".sg-flock"), ending: !!q(".ending") }; }).catch(() => ({}));
async function watchTv(tv, solo, until) {
  let saw = new Set(), was = "", cuts = 0;
  while (Date.now() < until) {
    const w = await where(tv); if (w.over) break; if (w.film) { await tv.locator(".film-skip").click().catch(() => {}); await tv.waitForTimeout(400); continue; } saw.add(w.name);
    (await fits(tv).catch(() => [])).forEach((b) => check(false, `TV ${w.name}: ${b}`));
    if (w.cut) { if (was !== "cut") { cuts++; for (const [i, t] of [500, 1000, 900].entries()) { await tv.waitForTimeout(t); await shot(tv, `cut-${cuts}-${i}`); } } was = "cut"; }
    else if (w.fly) { if (was !== "fly") { await tv.waitForTimeout(1900); await shot(tv, `fly-${w.fly}`); } was = "fly"; }
    else { was = "";
      if (w.arriving) await shot(tv, "arriving", 3); else if (w.picks !== null && w.picks !== undefined) { await shot(tv, `picks-${w.picks}`); }
      else if (w.title) { await shot(tv, `title-${w.name}`, 2); await tv.keyboard.press("Enter"); }
      else if (w.ending) await shot(tv, "ending"); else if (w.flock) await shot(tv, `${w.name}-flock`, 2);
      else if (w.pad && solo) { await tv.waitForTimeout(500); await shot(tv, `${w.name}-ask`, 2); const go = await answer(tv); await shot(tv, `${w.name}-typed`); await go?.(); }
      else if (w.done) { await shot(tv, `${w.name}-${w.pop ? "won" : "done"}`, 3); if (w.pop) { await tv.waitForTimeout(500); await tv.keyboard.press("Enter"); } }
      else await shot(tv, `${w.name}-${w.rule ? "meet" : "play"}`, 2);
    }
    await tv.waitForTimeout(120);
  }
  check(await tv.locator(".result").count(), "did not finish"); await tv.waitForTimeout(600); await shot(tv, "result"); return [...saw];
}
const SIZE = { solo: [{ width: 1600, height: 900 }], s43: [{ width: 1024, height: 768 }], wide: [{ width: 2200, height: 900 }], lphone: [{ width: 735, height: 339 }, { hasTouch: true, isMobile: true, deviceScaleFactor: 2 }], party: [{ width: 1600, height: 900 }], draw: [{ width: 1600, height: 900 }] };
const [viewport, opts] = SIZE[mode], ctx = await browser.newContext({ viewport, ...opts }); await fast(ctx); const tv = await ctx.newPage(); watch(tv, "TV"); let busy = true, playing = []; const phoneList = [];
if (mode === "party") {
  await tv.goto(`${base}/app/?nobrief&nowelcome`); const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name, i) => { const c = await browser.newContext({ ...devices[i === 1 ? "iPhone SE" : i === 2 ? "iPhone 13 landscape" : "iPhone 13"] }); await fast(c); await c.addInitScript(() => { window._asked = []; const W = WebSocket; window.WebSocket = class extends W { constructor(...a) { super(...a); this.addEventListener("message", (e) => { try { const m = JSON.parse(e.data), k = m.t === "ask" ? m.id : m.round; if (k && !_asked.includes(k)) _asked.push(k); if (m.t === "ask") setTimeout(() => { if (!document.querySelector(".sgp-play, .wait")) console.error(`nothing to answer with: ${m.look}`); }, 120); } catch { /* not ours */ } }); } }; });
    const ph = await c.newPage(); watch(ph, name); phoneList.push(ph); await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph; }));
  playing = phones.map(async (ph, i) => { let last = ""; while (busy) { const now = await ph.evaluate(() => { const low = [...document.querySelectorAll(".sg-go, .sg-opt, .sg-key, .sgp-line, .sgp-by, .sgp-note")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.bottom > innerHeight + 1 || r.right > innerWidth + 1); }).map((e) => `${e.className} ${e.textContent.slice(0, 20)}`); return { low: low[0] || "", wide: document.documentElement.scrollWidth > innerWidth + 1, key: document.querySelector(".sgp-play")?.textContent || "", kind: document.querySelector(".sg-ask2, .sg-keys")?.className.replace(/\W+/g, "-") || "", page: document.querySelector(".sgp-big")?.textContent || "" }; }).catch(() => null); if (!now) return;
    check(!now.low, `phone ${i} (${now.kind || now.page}): off the screen: ${now.low}`); check(!now.wide, `phone ${i} scrolls sideways`);
    if (now.key && now.key !== last) { await ph.waitForTimeout(200 + i * 60); if (i < 3) await shot(ph, `phone${i}-${now.kind}`, 1); const go = await answer(ph).catch(() => {}); if (i < 3 && go) await shot(ph, `phone${i}-${now.kind}-typed`); await go?.(); last = await ph.evaluate(() => document.querySelector(".sgp-play")?.textContent || "").catch(() => ""); } else if (now.page && i < 3) await shot(ph, `phone${i}-page`, 2); await ph.waitForTimeout(150); } });
}
await start(tv); const saw = await watchTv(tv, mode !== "party", Date.now() + (parts ? 75_000 + 60_000 * parts.split(",").length : 330_000)); busy = false; await Promise.all(playing);
if (phoneList.length) { const got = await Promise.all(phoneList.map((p) => p.evaluate(() => _asked.slice().sort().join()))); check(got[0] && got.every((g) => g === got[0]), "the phones were not all asked the same questions"); console.log(`every phone was asked ${got[0].split(",").length} times`); } // nobody is ever left out
await browser.close(); console.log(`${mode} ${parts}: saw ${saw.join(", ")}`); if (errors.length) { console.error([...new Set(errors)].slice(0, 30).join("\n")); process.exit(1); } console.log("The bigger Sum of the Gods: all good");
