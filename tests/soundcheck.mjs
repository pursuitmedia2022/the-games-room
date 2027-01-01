// Sound Check, The Phantom's Last Act: plays solo runs and a TV with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/soundcheck.mjs http://127.0.0.1:8787 [shots-dir] [solo|lose|music|party|spare] [phones, 2 to 8]
import { createRequire } from "node:module";
import { QUESTIONS } from "../site/js/data/questions.js";
import { DECADES, ARTISTS } from "../site/js/data/music.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 5), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); };
const ANSWER = new Map([...QUESTIONS.music.map((q) => [q.q, q.a]), ...DECADES.map((d) => [d.q, Math.floor(d.y / 10) * 10 + "s"]), ...ARTISTS.map((a) => [a.clues[0], a.a])]), num = (t) => +(t || "").replace(/\D/g, "");
const browser = await chromium.launch(), K = 2.5;
const fast = (ctx) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, K);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
// the Phantom's intro film: it comes up after Start, and Skip goes straight to the first act
// the winner's film, after the bow: seen once, then skipped
const won = new Set(), winFilm = async (p, name) => { const f = p.locator('.film[aria-label^="The winner"]'); if (won.has(name) || !await f.count()) return; won.add(name); await shot(p, `${name}-winfilm`, 1500); await p.locator(".film-skip").click({ timeout: 5000 }); };
const film = async (p, name) => { await p.locator(".film").waitFor({ timeout: 15_000 }); await shot(p, name + "-film", 4200); await p.locator(".film-skip").click(); await p.locator(".film").waitFor({ state: "detached", timeout: 5000 }); };
const state = (p) => p.evaluate(() => ({ q: document.querySelector(".op-in .question, .op-clues li")?.textContent, who: !!document.querySelector(".op-clues"), live: !!document.querySelector("button.op-ans:not(:disabled)"), o: [...document.querySelectorAll(".op-ans")].map((x) => x.dataset.value), done: !!document.querySelector(".op-ans.correct"),
  big: document.querySelector(".op-big")?.textContent || "", kick: document.querySelector(".op-k")?.textContent || "", title: !!document.querySelector(".op-in.title"), bow: !!document.querySelector(".op-in.bow"), over: !!document.querySelector(".result"),
  lit: document.querySelectorAll(".op-boxes .op-flame:not(.out)").length, ghosts: document.querySelectorAll(".op-seat.ghost").length, spill: [...document.querySelectorAll(".op-in")].some((e) => e.scrollHeight > e.clientHeight + 2) }));

/** The right tune at the right time: Phantom Funk under the game, the Phantom's song in the film and on the start screen. */
async function music() {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }), p = await b.newPage(); watch(p, "music");
  await p.addInitScript(() => { window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
    P.start = function (at = 0, ...a) { this.rec = { len: this.buffer.duration, loop: this.loop, on: true }; window.heard.push(this.rec); this.addEventListener("ended", () => { this.rec.on = false; }); return start.call(this, at, ...a); };
    P.stop = function (at = 0, ...a) { const r = this.rec, left = at - this.context.currentTime; if (r) { if (left > 5) setTimeout(() => { r.on = false; }, left * 1000); else r.on = false; } return stop.call(this, at, ...a); }; /* a song is told its own end when it starts */ });
  const on = () => p.evaluate(() => window.heard.filter((x) => x.on && x.len > 10).map((x) => `${x.len.toFixed(1)}${x.loop ? " loop" : ""}`).join(", "));
  const is = async (want, when) => { let got; for (let i = 0; i < 60; i++) { got = await on(); if (got === want) return; await p.waitForTimeout(200); } errors.push(`music: ${when} should be "${want}", was "${got}"`); };
  await p.goto(`${base}/app/?nobrief&nowelcome#/sound-check`); await p.locator(".lobby-start").waitFor(); await p.mouse.click(5, 400); await p.waitForTimeout(2500);
  const lobby = async (want, when) => { const got = (await on()).split(", ").filter((x) => x !== "34.3 loop").join(", "); check(got.replace(" loop", "") === want, `music: ${when} should have "${want}", had "${got}"`); }; // the lounge loop is there but silent
  await lobby("47.4", "the start screen before the film"); await p.locator(".lobby-start").click(); await is("10.7", "the film"); check(await p.locator(".film").count() === 1, "music: the film should be on");
  await p.locator(".film-skip").click();
  await is("64.6 loop", "the game"); await p.locator("button.op-ans:not(:disabled)").first().waitFor({ timeout: 20000 }); await is("64.6 loop", "the first question");
  await p.evaluate(() => { location.hash = "#/"; }); await p.waitForTimeout(2500); check(!/64\.6|47\.4/.test(await on()), "music: leaving should stop the tune");
  { await p.evaluate(() => { location.hash = "#/sound-check"; }); await p.locator(".lobby-start").waitFor(); await p.waitForTimeout(2500); await lobby("47.4", "the start screen the second time"); await p.locator(".lobby-start").click(); await p.locator(".op-in").first().waitFor({ timeout: 15_000 }); check(await p.locator(".film").count() === 0, "film: played a second time"); }
  await b.close(); console.log("music checked");
}

/** Solo: gets the questions numbered in `miss` wrong. */
async function solo(name, miss, wantOver) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); const p = await ctx.newPage(); watch(p, name);
  await p.goto(`${base}/app/?nobrief&nowelcome#/sound-check`); await p.locator(".lobby-start").waitFor(); if (name === "solo") await shot(p, "solo-lobby", 400); await p.locator(".lobby-start").click(); await film(p, name);
  let last = "", asked = 0, haunts = 0; const end = Date.now() + 110_000;
  while (Date.now() < end) {
    await winFilm(p, name); const s = await state(p); if (s.over) break; check(!s.spill, `${name}: words do not fit: ${s.big || s.q}`);
    if (s.live && /^Whose candle/.test(s.q)) { if (s.q !== last) { last = s.q; haunts++; await shot(p, `${name}-haunt`, 200); await p.locator("button.op-ans").first().click({ timeout: 2500 }).catch(() => {}); } }
    else if (s.live && s.q !== last) { last = s.q; asked++; const i = s.o.indexOf(ANSWER.get(s.q)); check(i >= 0, `no right answer: ${s.q}`); if (asked === 2 || asked === 7 || asked === 12) await shot(p, `${name}-q${asked}`, 200); await p.locator(".op-ans").nth(miss.includes(asked) ? (i + 1) % 4 : i).click({ timeout: 2500 }).catch(() => {}); }
    else if (s.title && asked) await shot(p, `${name}-act`, 500);
    else if (s.bow) await shot(p, `${name}-bow`, 900);
    else if (asked && s.big) { if (miss.includes(asked)) await shot(p, `${name}-puff${asked}`, 250); await p.keyboard.press("Enter"); }
    await p.waitForTimeout(40);
  }
  check((await state(p)).over, `${name} did not finish`); await shot(p, `${name}-result`, 900); check(asked >= wantOver, `${name}: ${asked} questions, fewer than ${wantOver}`);
  const rows = await p.locator(".result .scoreboard:not(.hiscores) tr").count(); check(rows === 4, `${name}: ${rows} players on the end page, not 4`);
  console.log(`${name}: ${asked} questions, ${haunts} haunted`); await ctx.close();
}

/** A party. plan(i, asked, isGhost) says whether phone i answers right (true), wrong (false) or not at all (null). Ghosts always haunt the player with the fewest candles. */
async function group(name, size, plan) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx);
  const tv = await ctx.newPage(); watch(tv, name + " TV"); await tv.goto(`${base}/app/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = []; // one at a time, so the seats are in order
  for (const nm of ["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, size)) {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c); const ph = await c.newPage(); watch(ph, nm);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(nm); await ph.getByRole("button", { name: "Join" }).click();
    await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); phones.push(ph);
  }
  await tv.goto(`${base}/app/?nobrief&nowelcome#/sound-check`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click(); await film(tv, name);
  const pstate = (ph) => ph.evaluate(() => ({ q: document.querySelector(".pk-q")?.textContent, o: [...document.querySelectorAll(".pk-tiles:not(.locked) .pk-tile .t")].map((x) => x.textContent), ghost: /haunt/.test(document.querySelector(".pk-meta")?.textContent || ""), seats: [...document.querySelectorAll(".oq-haunt .oq-seat:not(.hit)")].map((b) => +/(\d) candles/.exec(b.getAttribute("aria-label"))[1]), page: document.querySelector(".oq-page")?.textContent || "" }));
  let asked = 0, last = ""; const end = Date.now() + 200_000, T = `${name}${size}-`, saw = new Set(), bigs = new Set();
  while (Date.now() < end) {
    await winFilm(tv, name); const t = await state(tv); if (t.over) break; check(!t.spill, `${name} TV: words do not fit: ${t.big || t.q}`); if (t.big) bigs.add(t.big);
    if (t.q && t.q !== last && !t.done) { last = t.q; asked++; }
    if (asked === 1 && t.done) await shot(tv, T + "answered"); if (t.q && !t.done && asked === 2) await shot(tv, T + "question", 200); if (t.who && !t.done && t.ghosts) await shot(tv, T + "who", 200);
    if (/Lights out|new ghosts/.test(t.big)) await shot(tv, T + "out", 400); if (/haunts/.test(t.big)) await shot(tv, T + "haunts", 330); if (/is back/.test(t.big)) await shot(tv, T + "back", 200); if (/themselves/.test(t.big)) await shot(tv, T + "spared", 200); if (/choosing/.test(t.big)) await shot(tv, T + "choosing", 100); if (t.bow) await shot(tv, T + "bow", 900);
    await Promise.all(phones.map(async (ph, i) => {
      const s = await pstate(ph).catch(() => null); if (!s) return;
      if (s.page) { const k = s.page.slice(0, 9).trim(); if (!saw.has(k)) { saw.add(k); await shot(ph, `${name}-phone-${k.replace(/\W+/g, "-")}`, 420); } }
      if (s.seats.length) { await shot(ph, `${name}-phone-haunt`, 100); const lo = s.seats.indexOf(Math.min(...s.seats)); await ph.locator(".oq-seat").nth(lo).click({ timeout: 800 }).catch(() => {}); }
      else if (s.q && s.o.length && !t.done) { if (i === 0) await shot(ph, `${name}-phone-question`); const right = s.o.indexOf(ANSWER.get(s.q === "Who is it?" ? last : s.q)), want = plan(i, asked, s.ghost); if (right < 0 || want === null) return; await ph.locator(".pk-tile").nth(want ? right : (right + 1) % 4).click({ timeout: 600, force: true }).catch(() => {}); }
    }));
    if (asked > 1 && t.big && !t.title && !t.bow && !/choosing|haunts/.test(t.big)) await tv.keyboard.press("Enter");
    await tv.waitForTimeout(30);
  }
  check((await state(tv)).over, `${name} did not finish`); await shot(tv, T + "result", 1200);
  const done = await Promise.all(phones.map((ph) => ph.locator(".big-score").textContent({ timeout: 8000 }).then(num).catch(() => -1))); check(!done.includes(-1), `${name}: a phone has no final score`);
  console.log(`${name} of ${size} (${code}): ${asked} questions, scores ${done.join(", ")}; phones saw ${[...saw].join(" | ")}`); await ctx.close(); return { asked, done, bigs: [...bigs], saw };
}
const want = (n) => !only || only === n;
await Promise.all([
  want("solo") && solo("solo", [2, 3], 4), // two wrong early on, then right until the last computer player is out or the acts are over
  want("music") && music(),
  want("lose") && solo("lose", [1, 3, 4], 5),
  want("party") && group("party", N, (i, n, ghost) => ghost || i === 0 || (i === 1 ? n % 3 !== 0 : n % 2 === 0 && i % 2 === 0)).then((r) => { check(r.bigs.some((b) => /haunts/.test(b)), "no ghost haunted anybody"); check(r.bigs.some((b) => /is back/.test(b)), "no ghost came back"); }),
  want("spare") && group("spare", 2, (i, n) => (n > 3 ? i === 0 : n === 3 ? null : false)).then((r) => { check(r.bigs.some((b) => /themselves/.test(b)), "the last candles did not light themselves"); check(r.asked === 4, `spare took ${r.asked} questions`); check(r.done[0] > r.done[1], "the last candle did not win"); }),
].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Sound Check: all good");
