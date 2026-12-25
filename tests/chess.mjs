// Chess: The King's Feast. Special moves from set positions, a party with two phones, a surrender, and other screen shapes, the two films, through the real
// Worker (run `npm run dev:nologin` first). Usage: node tests/chess.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|quit|shapes]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); };
const browser = await chromium.launch();
const fast = (ctx, k = 4) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); p.on("response", (r) => r.status() === 404 && /chess|feast/.test(r.url()) && errors.push(`${who}: missing ${r.url()}`)); };
const taken = new Set(), shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
/** The intro film before the first game, or the winner's film: is it on, and does Skip end it. */
const INTRO = "The Chess intro film", WIN = "The winner's film", film = async (p, name, label) => { const f = p.locator(".film:not(.out)"); await f.waitFor({ timeout: 25_000 }); check(await f.getAttribute("aria-label") === label, `${name}: the wrong film`); await shot(p, `${name}-film`, /party|quit/.test(name) ? 250 : 1200); await f.locator(".film-skip").click({ timeout: 4000 }).catch(() => {}); /* the parties run nine times as fast, so it can be over already */ await f.waitFor({ state: "detached" }); };
const sq = (n) => (8 - +n[1]) * 8 + "abcdefgh".indexOf(n[0]);
const board = (fen) => fen.split("/").flatMap((r) => [...r].flatMap((c) => (+c ? Array(+c).fill("") : [c])));
const state = (fen, turn = "w", castle = "", ep = -1) => ({ v: 1, at: Date.now(), data: { s: { b: board(fen), turn, castle, ep, half: 0 }, last: null, plies: 20, taken: { w: ["p", "n"], b: ["P"] }, depth: 1 } });
const men = (p) => p.evaluate(() => document.querySelectorAll(".fe-man").length);
const fits = async (p, who) => check(...await p.evaluate((who) => {
  const bar = document.querySelector(".fe-bar").getBoundingClientRect(), head = document.querySelector(".topbar")?.getBoundingClientRect().bottom || 0, bad = [];
  for (const e of document.querySelectorAll(".fe-sq, .fe-hop img")) { const r = e.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth || r.top < head - 2 || r.bottom > bar.top + 1) bad.push(`${e.className || e.src.slice(-7)} ${[r.left, r.top, r.right, r.bottom].map(Math.round)} bar ${Math.round(bar.top)}`); }
  for (const e of document.querySelectorAll(".fe-title, .fe-sub, .fe-who b, .fe-who span")) if (e.scrollWidth > e.clientWidth + 1) bad.push(`cut off: ${e.textContent}`);
  return [!bad.length, `${who}: ${bad.slice(0, 5).join("; ")}`];
}, who));

async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 2); const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/?nowelcome#/chess`); await p.locator(".lobby-start").waitFor(); await shot(p, "lobby", 500); await p.locator(".lobby-start").click(); await film(p, "intro", INTRO); await p.locator("#fe .fe-sq.can").first().waitFor();
  check(await men(p) === 32, "32 pieces at the start"); await shot(p, "start", 2500); await fits(p, "start");
  await p.locator(`.fe-sq[data-i="${sq("b1")}"]`).click(); check(await p.locator(".fe-sq.dest").count() === 2, "a knight has two moves at the start"); await shot(p, "picked", 200);
  // a click on a rider's head picks its piece, not the square behind
  await p.keyboard.press("Escape").catch(() => {});
  await p.goto(`${base}/?nowelcome#/`); await p.waitForTimeout(300);
  const from = async (name, st, a, b, want) => {
    await p.goto(`${base}/?nowelcome#/`); await p.waitForTimeout(150); await p.evaluate((v) => localStorage.setItem("gr:save:chess", JSON.stringify(v)), st);
    await p.goto(`${base}/?nowelcome#/chess`); await p.locator(".lobby-start").click(); await p.locator("#fe .fe-sq.can").first().waitFor({ timeout: 8000 }); const n = await men(p);
    await p.locator(`.fe-sq[data-i="${sq(a)}"]`).click(); await shot(p, `${name}-picked`, 200); await p.locator(`.fe-sq.dest[data-i="${sq(b)}"]`).click(); await want(n, st);
  };
  const now = () => p.evaluate(() => JSON.parse(localStorage.getItem("gr:save:chess") || "null")?.data), after = async () => { const t = Date.now(); while (Date.now() - t < 9000) { const d = await now(); if (!d || d.plies > 20) return d; await p.waitForTimeout(60); } return now(); };
  await from("take", state("rn2kb1r/p3qppp/2p2n2/1p2p1B1/2B1P3/1QN5/PPP2PPP/R3K2R", "w", "KQkq"), "c3", "b5", async (n) => { await p.locator(".cl").waitFor(); await shot(p, "take-scene", 480); check(/Knight takes Pawn/.test(await p.locator(".cl-say").textContent()), "the scene has the wrong name"); await p.locator(".cl").waitFor({ state: "detached" }); const d = await after(); check(d.taken.w.length === 3, "the pawn is not beside White"); check(await men(p) === n - 1, "the taken piece is still there"); await shot(p, "take-after"); });
  await from("skip", state("4k3/8/8/3p4/4P3/8/8/4K3"), "e4", "d5", async (n) => { await p.locator(".cl").waitFor(); const t = Date.now(); await p.mouse.click(500, 400); await p.locator(".cl").waitFor({ state: "detached" }); check(Date.now() - t < 600, "a click did not skip the scene"); await after(); check(await men(p) === n - 1, "skipping lost a piece"); });
  await from("castle", state("4k3/pppppppp/8/8/8/8/PPPPPPPP/R3K2R", "w", "KQ"), "e1", "g1", async () => { const d = await after(); check(d.s.b[sq("g1")] === "K" && d.s.b[sq("f1")] === "R", "castling"); await shot(p, "castled"); });
  await from("passing", state("4k3/8/8/3pP3/8/8/8/4K3", "w", "", sq("d6")), "e5", "d6", async (n) => { await p.locator(".cl").waitFor({ timeout: 3000 }); const d = await after(); check(!d.s.b[sq("d5")] && d.s.b[sq("d6")] === "P", "en passant"); check(await men(p) === n - 1, "en passant left the pawn"); });
  await from("crown", state("8/P3k3/8/8/8/8/8/4K3"), "a7", "a8", async () => { const d = await after(); check(d.s.b[0] === "Q", "promotion"); await shot(p, "crowned", 200); check(await p.locator('.fe-hop img[src*="wQ"]').count() === 1, "no queen on the board"); });
  await from("mate", state("6k1/5ppp/8/8/8/8/5PPP/3R2K1"), "d1", "d8", async () => { await p.locator(".fe-title", { hasText: "Checkmate" }).waitFor({ timeout: 6000 }); await p.waitForTimeout(1500); await shot(p, "mate"); await p.locator(".fe-act .btn").click(); await film(p, "win", WIN); await p.locator(".result").waitFor(); await shot(p, "result", 600); });
  await p.goto(`${base}/?nowelcome#/checkers`); await p.locator(".lobby-start").click(); await p.locator(".c3-scene .ck-sq.can").first().waitFor(); await shot(p, "checkers", 2500);
  console.log("solo: special moves played"); await ctx.close();
}
async function party(quit) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 9); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Maximilian Longname"].map(async (name, i) => { const c = await browser.newContext({ ...devices[i ? "iPhone SE" : "iPhone 13"] }); await fast(c, 9); const ph = await c.newPage(); watch(ph, name); await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph; }));
  await tv.goto(`${base}/?nowelcome#/chess`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click(); await film(tv, "party-intro", INTRO); await tv.locator("#fe").waitFor();
  const end = Date.now() + 240_000; let turns = 0, won = false;
  while (Date.now() < end && !await tv.locator(".result").count()) {
    if (await tv.locator(".film:not(.out)").count()) { won = true; await film(tv, "party-win", WIN); await tv.locator(".result").waitFor({ timeout: 9000 }).catch(() => {}); continue; }
    for (const [i, ph] of phones.entries()) {
      const can = ph.locator(".fe-pb .ck-sq.can"); if (!await can.count()) { if (turns === 5) await shot(ph, "phone-waiting", 100); continue; }
      if (quit && turns === 4) { await ph.evaluate(() => { const b = document.querySelector(".fe-quit"); b.click(); b.click(); }); turns++; await tv.locator(".fe-title", { hasText: "wins the battle" }).waitFor({ timeout: 6000 }); await shot(tv, "surrendered", 100); await film(tv, "quit-win", WIN); won = true; await tv.locator(".result").waitFor({ timeout: 9000 }); break; }
      const take = ph.locator(".fe-pb .ck-sq.dest:has(.cpiece)"), dest = ph.locator(".fe-pb .ck-sq.dest");
      for (let k = 0; k < 6; k++) { await can.nth(Math.floor(Math.random() * await can.count())).tap({ timeout: 700 }).catch(() => {}); if (await take.count() || (k > 3 && await dest.count())) break; }
      if (turns > 11 && await take.count()) { await shot(ph, `phone-${i ? "blue" : "red"}`, 60); if (i) await fits(tv, "party"); }
      const d = await take.count() ? take : dest; if (await d.count()) { await d.first().tap({ timeout: 700 }).catch(() => {}); turns++; if (turns === 24) await shot(tv, "party"); }
    }
    await tv.waitForTimeout(40);
  }
  check(await tv.locator(".result").count(), "the party did not finish"); check(!quit || won, "no winner's film after a surrender"); console.log(`party${quit ? " with a surrender" : ""}: ${turns} moves`); await Promise.all([ctx, ...phones.map((p) => p.context())].map((c) => c.close()));
}
async function shapes() {
  await Promise.all([[1280, 720], [1280, 800], [1024, 768], [2560, 1080], [1920, 1080], [844, 390]].map(async ([width, height]) => {
    const small = Math.min(width, height) < 500, ctx = await browser.newContext({ viewport: { width, height }, ...(small ? { hasTouch: true, isMobile: true } : {}) }), p = await ctx.newPage(); watch(p, `${width}x${height}`);
    await p.goto(`${base}/?nowelcome`); await p.evaluate((v) => localStorage.setItem("gr:save:chess", JSON.stringify(v)), state("rn2kb1r/p3qppp/2p2n2/1p2p1B1/2B1P3/1QN5/PPP2PPP/R3K2R", "w", "KQkq"));
    await p.goto(`${base}/?nowelcome#/chess`); await p.locator(".lobby-start").click(); await p.locator(".fe-sq.can, .c3-scene .ck-sq.can").first().waitFor(); await p.waitForTimeout(4500);
    if (await p.locator("#fe").count()) await fits(p, `${width}x${height}`); else check(small, `${width}x${height}: no feast`); await shot(p, `shape-${width}x${height}`); await ctx.close();
  })); console.log("shapes looked at");
}
await Promise.all([(!only || only === "solo") && solo(), (!only || only === "party") && party(), (!only || only === "quit") && party(true), (!only || only === "shapes") && shapes()].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Chess: all good");
