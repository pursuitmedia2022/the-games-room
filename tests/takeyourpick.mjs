// Take Your Pick: checks its question lists, then plays a solo game, a TV with three phones to the end and the music through the real Worker
// (run `npm run dev:nologin` first). Usage: node tests/takeyourpick.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|music] [phones, 2 to 8]
import { createRequire } from "node:module";
import { QUESTIONS } from "../site/js/data/questions.js";
import { PICKS } from "../site/js/data/takeyourpick.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 3), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); };
const ANSWER = new Map(QUESTIONS.music.map((q) => [q.q, q.a])), once = new Set();
for (const [kind, levels] of Object.entries(PICKS)) { check(levels.length === 4, `${kind} needs four levels`); levels.forEach((l, i) => { check(l.length >= 8, `${kind} ${i + 1}00 has only ${l.length} questions`); l.forEach((q) => { check(ANSWER.has(q), `not in questions.js: ${q}`); check(!once.has(q), `listed twice: ${q}`); once.add(q); }); }); }

const browser = await chromium.launch();
const fast = (ctx, speed) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, speed);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
const choose = (q, opts) => { const i = opts.indexOf(ANSWER.get(q)); if (i < 0) errors.push(`no right answer on screen for: ${q}`); return Math.random() < 0.7 ? i : (i + 1) % opts.length; };

/** The winner's film, just before the end page. */
const won = new Set(), winFilm = async (p, name) => { const f = p.locator('.film[aria-label^="The winner"]'); if (won.has(name) || !await f.count()) return; won.add(name); await shot(p, `${name}-winfilm`, 1500); await p.locator(".film-skip").click({ timeout: 5000 }); };
async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 4);
  const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/?nobrief&nowelcome#/take-your-pick`); await p.locator(".lobby-start").waitFor(); await shot(p, "solo-lobby", 400);
  await p.locator(".lobby-start").click(); await p.locator(".film").waitFor({ timeout: 15_000 }); await shot(p, "solo-film", 2200); await p.locator(".film-skip").click({ timeout: 3000 }).catch(() => check(false, "the film ended by itself")); let last = "", asked = 0, picked = 0, climbs = 0; const news = new Set(); const end = Date.now() + 170_000;
  while (Date.now() < end && !(await p.locator(".result").count())) {
    await winFilm(p, "solo");
    const s = await p.evaluate(() => { const q = document.querySelector(".tp-panel.on .question"), b = [...document.querySelectorAll(".tp-ans")]; return { q: q?.textContent, live: b.some((x) => !x.disabled), o: b.map((x) => x.dataset.value), n: document.querySelectorAll(".tp-board button.tp-pk:not(:disabled)").length, go: !!document.querySelector("button.tp-go"), news: document.querySelector(".tp-panel.news .tp-big")?.textContent, spill: [...document.querySelectorAll(".tp-panel")].some((e) => e.offsetHeight > 660) }; });
    check(!s.spill, `solo: the panel is too tall: ${s.q}`);
    if (s.news) { news.add(s.news); await shot(p, `solo-${/storm/.test(s.news) ? "storm" : /Zap/.test(s.news) ? "zap" : "headliner"}`, 250); }
    if (s.go) { await shot(p, "solo-climb", 150); if (await p.locator(climbs % 4 === 3 ? "button.tp-go.hold" : "button.tp-go.up").click({ timeout: 2500 }).then(() => 1, () => 0)) climbs++; continue; }
    if (s.n) { check(s.n === 20 - picked, `${s.n} picks on the board after ${picked}`); if (!picked) await shot(p, "solo-board", 300); if (picked === 12) await shot(p, "solo-board-later", 200); const b = p.locator(".tp-board button.tp-pk:not(:disabled)"); if (await b.nth(Math.floor(Math.random() * s.n)).click({ timeout: 2500 }).then(() => 1, () => 0)) { picked++; if (picked === 3 && shots) for (let i = 0; i < 4; i++) await shot(p, `solo-fly-${i}`, 60); } }
    else if (s.q && s.live && s.q !== last) { last = s.q; asked++; if (asked === 2) await shot(p, "solo-question", 200); await p.locator(".tp-ans").nth(choose(s.q, s.o)).click({ timeout: 2500 }).catch(() => {}); if (asked === 2) await shot(p, "solo-answer", 120); }
    await p.waitForTimeout(25);
  }
  check(await p.locator(".result").count(), "solo did not finish"); check(asked === 20, `solo asked ${asked} questions`); check(climbs === 4, `solo chose to climb or hold ${climbs} times`); check([...news].some((x) => /storm/.test(x)), "no storm"); await shot(p, "solo-result", 700);
  console.log(`solo: ${asked} questions, score ${await p.locator(".big-score").first().textContent().catch(() => "?")}`); await ctx.close();
}

async function group() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 4);
  const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nobrief&nowelcome`);
  const saved = () => (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, "");
  await tv.waitForFunction(() => /^[A-Z]{4}$/.test((Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, "")), null, { timeout: 15_000 });
  const code = await tv.evaluate(saved);
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c, 4); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click();
    await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph;
  }));
  await tv.goto(`${base}/?nobrief&nowelcome#/take-your-pick`); await tv.waitForTimeout(1200); await tv.locator(".lobby-start").click(); await tv.locator(".film").waitFor({ timeout: 15_000 }); await shot(tv, `tv${N}-film`, 2000); await shot(phones[0], "phone-film"); await tv.keyboard.press("Enter");
  let asked = 0, lastQ = "", chose = 0, went = 0; const saw = new Set(), T = `tv${N}-`; const end = Date.now() + 170_000;
  while (Date.now() < end && !(await tv.locator(".result").count())) {
    await winFilm(tv, "party");
    const t = await tv.evaluate(() => ({ q: document.querySelector(".tp-panel.on .question")?.textContent, done: !!document.querySelector(".tp-ans.correct"), n: document.querySelectorAll(".tp-board .tp-pk").length, up: !document.querySelector(".tp-board[hidden]"), news: document.querySelector(".tp-panel.news .tp-big")?.textContent, go: !!document.querySelector(".tp-go"), rungs: [...document.querySelectorAll(".tp-man")].map((x) => x.dataset.level), spill: [...document.querySelectorAll(".tp-panel")].some((e) => e.offsetHeight > 660) }));
    check(!t.spill, `TV: the panel is too tall: ${t.q || t.news}`); check(!t.rungs.length || (t.rungs.length === N && (new Set(t.rungs).size === N || /Zap/.test(t.news))), `two on one rung: ${t.rungs}`);
    if (t.news) { const k = /storm/.test(t.news) ? "storm" : /Zap/.test(t.news) ? "zap" : "closing"; if (!saw.has(k)) { saw.add(k); if (k === "zap" && shots) for (let i = 0; i < 5; i++) await shot(tv, `${T}zap-${i}`, i ? 60 : 0); else await shot(tv, T + k, 300); } }
    if (t.go) await shot(tv, T + "climb", 200); if (asked === 1 && t.up) await shot(tv, T + "climbing");
    if (t.q && t.q !== lastQ) { lastQ = t.q; asked++; }
    if (asked === 3 && t.q && !t.done) await shot(tv, T + "question", 150); if (asked === 3 && t.done) await shot(tv, T + "answer", 600); if (asked === 9 && t.up && t.n === 11) await shot(tv, T + "board", 700);
    await Promise.all(phones.map(async (ph) => {
      const s = await ph.evaluate(() => ({ q: document.querySelector(".pk-tiles:not(.locked)") && document.querySelector(".pk-q")?.textContent, o: [...document.querySelectorAll(".pk-tile .t")].map((x) => x.textContent), picks: document.querySelectorAll(".tp-rows:not(.locked) .tp-pk").length, res: !!document.querySelector(".tp-pts"), no: !!document.querySelector(".tp-pts.no"), star: !!document.querySelector(".tp-star"), dbl: !!document.querySelector(".pk-sub"), climb: !!document.querySelector(".tp-climb:not(.up, .hold)"), wet: document.querySelector(".tp-phone.wet .tp-pts")?.textContent }));
      if (s.wet) { await shot(ph, /Zap/.test(s.wet) ? "phone-zap" : "phone-storm", 100); }
      if (s.climb) { await shot(ph, "phone-climb", 200); if (await ph.locator(Math.random() < 0.75 ? ".tp-choice.up" : ".tp-choice.hold").click({ timeout: 600 }).then(() => 1, () => 0)) went++; return; }
      if (s.star) await shot(ph, "phone-wait"); if (s.res) await shot(ph, s.no ? "phone-miss" : "phone-right", 100);
      if (s.picks) { if (asked > 4) await shot(ph, "phone-pick"); if (await ph.locator(".tp-rows .tp-pk").nth(Math.floor(Math.random() * s.picks)).click({ timeout: 600 }).then(() => 1, () => 0)) chose++; }
      else if (s.q) { if (s.dbl) await shot(ph, "phone-question"); await ph.locator(".pk-tile").nth(choose(s.q, s.o)).click({ timeout: 500 }).catch(() => {}); }
    }));
    await tv.waitForTimeout(25);
  }
  check(await tv.locator(".result").count(), "party did not finish"); check(won.has("party"), "no winner's film for the party"); check(asked === 20, `party asked ${asked} questions`); check(went >= 4 * N - 3, `phones chose to climb or hold only ${went} times`); check(saw.has("storm") && saw.has("closing"), `missing: ${[...saw]}`); check(chose >= 18, `phones chose only ${chose} picks`); await shot(tv, T + "result", 700);
  const done = await Promise.all(phones.map((ph) => ph.locator(".big-score").textContent({ timeout: 8000 }).catch(() => "none"))); check(!done.includes("none"), "a phone has no final score");
  console.log(`party (${code}): ${asked} questions, ${chose} chosen on phones, scores ${done.join(", ")}`);
}
/** The song plays once on the start screen, the background tune loops under the game, neither overlaps the other, and leaving stops both. */
async function music() {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }), p = await b.newPage(); watch(p, "music");
  await p.addInitScript(() => { window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
    P.start = function (at = 0, ...a) { this.rec = { len: this.buffer.duration, loop: this.loop, on: true }; window.heard.push(this.rec); this.addEventListener("ended", () => { this.rec.on = false; }); return start.call(this, at, ...a); };
    P.stop = function (...a) { if (this.rec) this.rec.on = false; return stop.apply(this, a); }; });
  const on = () => p.evaluate(() => window.heard.filter((x) => x.on && x.len > 10).map((x) => `${x.len.toFixed(1)}${x.loop ? " loop" : ""}`).join(", "));
  const is = async (want, when) => { let got; for (let i = 0; i < 60; i++) { got = await on(); if (got === want) return; await p.waitForTimeout(200); } errors.push(`music: ${when} should be "${want}", was "${got}"`); };
  await p.goto(`${base}/?nobrief&nowelcome#/take-your-pick`); await p.locator(".lobby-start").waitFor(); await p.mouse.click(5, 400); await p.waitForTimeout(2500);
  const lobby = async () => (await on()).split(", ").filter((x) => x !== "34.3 loop").join(", "); // the lounge loop is there but silent
  let l = await lobby(); check(l === "80.0 loop", `music: the first start screen should play "80.0 loop", was "${l}"`);
  await p.locator(".lobby-start").click(); await p.locator(".film").waitFor(); await is("12.1", "the film"); await p.locator(".film-skip").click(); await is("80.0 loop", "the game"); await p.locator("#tp").waitFor({ timeout: 20000 }); await is("80.0 loop", "the board");
  await p.evaluate(() => { location.hash = "#/"; }); await p.waitForTimeout(1500); await p.evaluate(() => { location.hash = "#/take-your-pick"; }); await p.locator(".lobby-start").waitFor(); await p.waitForTimeout(2500); // a second go: the start screen sings, and no film
  l = await lobby(); check(l === "32.4", `music: the second start screen should sing "32.4", was "${l}"`);
  await p.locator(".lobby-start").click(); await is("80.0 loop", "the second game"); check(!(await p.locator(".film").count()), "the film should play only once");
  await p.evaluate(() => { location.hash = "#/"; }); await p.waitForTimeout(2500); check(!/80\.0|32\.4/.test(await on()), "music: leaving should stop the tune");
  await b.close(); console.log("music checked");
}

const run = (n) => !only || only === n;
await Promise.all([run("solo") && solo(), run("party") && group(), run("music") && music()].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Take Your Pick: all good");
