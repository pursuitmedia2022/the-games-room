// The Last Million: plays solo runs and a TV with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/lastmillion.mjs http://127.0.0.1:8787 [shots-dir] [solo|million|bust|party|music] [phones, 2 to 8]
import { createRequire } from "node:module";
import { QUESTIONS } from "../site/js/data/questions.js";
import { readFileSync } from "node:fs";
const PRIZES = JSON.parse(readFileSync(new URL("../site/js/games/last-million.js", import.meta.url), "utf8").match(/PRIZES = (\[.*?\])/)[1].replaceAll("_", "")); // the game itself needs a browser to load
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 4), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); };
const ANSWER = new Map(Object.values(QUESTIONS).flat().map((q) => [q.q, q.a])), num = (t) => +(t || "").replace(/\D/g, "");
const browser = await chromium.launch(), K = 2.5;
const fast = (ctx) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, K);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
/** Skip a film if one is playing. The first time each one is seen it is let run for a moment. */
const filmed = async (p, name, live = 0) => { const b = p.locator(".film:not(.out) .film-skip"); if (!await b.count()) return false; await shot(p, `${name}${live ? "win" : "intro"}-film`, 2600); await b.click({ timeout: 800 }).catch(() => {}); films.add(`${name}${live ? "win" : "intro"}`); return true; };
const films = new Set(), taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
const index = (q, opts, right) => { const i = opts.indexOf(ANSWER.get(q)); check(i >= 0, `no right answer on screen: ${q}`); return right ? i : (i + 1) % opts.length; };
const state = (p) => p.evaluate(() => ({ q: document.querySelector(".lm-in .question")?.textContent, live: !!document.querySelector("button.lm-ans:not(:disabled)"), o: [...document.querySelectorAll(".lm-ans")].map((x) => x.dataset.value), done: !!document.querySelector(".lm-ans.correct"),
  big: document.querySelector(".lm-big")?.textContent || "", choose: !!document.querySelector(".lm-in.choose"), final: !!document.querySelector(".lm-in.final"), over: !!document.querySelector(".result"), pot: document.querySelector(".lm-amount")?.textContent,
  spill: [...document.querySelectorAll(".lm-in")].some((e) => e.scrollHeight > e.clientHeight + 2) }));

/** Solo: walk after `walkAt` questions (0 = never), get question `missAt` wrong (0 = never). */
async function solo(name, walkAt, missAt, want) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); const p = await ctx.newPage(); watch(p, name);
  await p.goto(`${base}/?nobrief&nowelcome#/last-million`); await p.locator(".lobby-start").waitFor(); if (name === "solo") await shot(p, "solo-lobby", 400); await p.locator(".lobby-start").click();
  let last = "", asked = 0; const end = Date.now() + 100_000;
  while (Date.now() < end) {
    if (await filmed(p, `${name}-`, asked)) continue;
    const s = await state(p); if (s.over) break; check(!s.spill, `${name}: words do not fit: ${s.big || s.q}`);
    if (s.live && s.q !== last) { last = s.q; asked++; if (asked === 2) await shot(p, `${name}-question`, 150); await p.locator(".lm-ans").nth(index(s.q, s.o, asked !== missAt)).click({ timeout: 2500 }).catch(() => {}); }
    else if (s.choose) { if (asked === 5) await shot(p, `${name}-choose`, 200); await p.locator(asked === walkAt ? "button.walk" : "button.stay").click({ timeout: 1500 }).catch(() => {}); }
    else if (s.final) await shot(p, `${name}-final`, 700);
    else if (asked === 5 && s.big) { await shot(p, `${name}-right`, 1100); await p.keyboard.press("Enter"); }
    else if (asked && s.big) await p.keyboard.press("Enter");
    await p.waitForTimeout(40);
  }
  check((await state(p)).over, `${name} did not finish`); await shot(p, `${name}-result`, 900);
  check(films.has(`${name}-intro`) && (!want || films.has(`${name}-win`)), `${name}: wrong films: ${[...films]}`);
  const score = await p.evaluate(() => { const r = [...document.querySelectorAll(".result .scoreboard:not(.hiscores) tr")].find((x) => /Player 1/.test(x.textContent)); return r ? +r.lastElementChild.textContent.replace(/\D/g, "") : -1; }); const rows = await p.locator(".result .scoreboard:not(.hiscores) tr").count(); check(rows === 4, `${name}: ${rows} players on the end page, not 4`);
  if (score) { const sent = await p.evaluate(async () => { const r = await fetch("/api/scores/last-million", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Test", score: 1000000 }) }); return r.status; }); check(sent === 200, `the board refused a million (${sent})`); }
  console.log(`${name}: ${asked} questions, ${score}`); await ctx.close();
}

/** A party: the last phone goes out first, then one more each question; the second phone walks after question three; the first stays as long as it can. */
async function group() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx);
  const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click();
    await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph;
  }));
  await tv.goto(`${base}/?nobrief&nowelcome#/last-million`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click();
  const pstate = (ph) => ph.evaluate(() => ({ q: document.querySelector(".pk-q")?.textContent, o: [...document.querySelectorAll(".pk-tiles:not(.locked) .pk-tile .t")].map((x) => x.textContent), choose: !!document.querySelector(".lp-choose .lm-btn:not(.hit)"), fun: /fun/.test(document.querySelector(".pk-meta")?.textContent || ""), page: document.querySelector(".lp-page")?.textContent || "" }));
  let asked = 0, last = "", max = 0; const end = Date.now() + 150_000, T = `tv${N}-`, saw = new Set();
  while (Date.now() < end) {
    if (await filmed(tv, `tv${N}-`, asked)) continue;
    const t = await state(tv); if (t.over) break; check(!t.spill, `TV: words do not fit: ${t.big || t.q}`); max = Math.max(max, num(t.pot));
    if (t.q && t.q !== last && !t.done) { last = t.q; asked++; }
    if (asked === 1 && t.done) await shot(tv, T + "answered");
    if (asked === 2 && t.q && !t.done) await shot(tv, T + "question", 250);
    if (/out!$/.test(t.big)) await shot(tv, T + "out", 900); if (/walks?!$/.test(t.big)) await shot(tv, T + "walks", 250); if (t.final) await shot(tv, T + "final", 700);
    await Promise.all(phones.map(async (ph, i) => {
      const s = await pstate(ph).catch(() => null); if (!s) return;
      if (s.page) { saw.add(s.page.slice(0, 5)); if (/^You’re out/.test(s.page)) await shot(ph, "phone-out"); if (/yours/.test(s.page)) await shot(ph, "phone-walked"); if (/^Right/.test(s.page) && i === 0) await shot(ph, "phone-right"); }
      if (s.choose) { if (i === 0 && asked === 3) { await shot(tv, T + "choose", 100); await shot(ph, "phone-choose", 100); } await ph.locator(i === 1 && asked === 3 ? ".lm-btn.walk" : ".lm-btn.stay").click({ timeout: 800 }).catch(() => {}); }
      else if (s.q && s.o.length) { if (i === 0) await shot(ph, "phone-question"); if (s.fun && i % 2) return; // some of those who are out don't bother
        const falls = i > 1 && N - i <= asked - 1; await ph.locator(".pk-tile").nth(index(s.q, s.o, !falls)).click({ timeout: 600, force: true }).catch(() => {}); }
    }));
    if (asked > 3 && t.big && !t.choose && !t.final) await tv.keyboard.press("Enter");
    await tv.waitForTimeout(30);
  }
  check((await state(tv)).over, "party did not finish"); check(asked === 10, `party asked ${asked} questions`); await shot(tv, T + "result", 1200);
  const done = await Promise.all(phones.map((ph) => ph.locator(".big-score").textContent({ timeout: 8000 }).then(num).catch(() => -1))); check(!done.includes(-1), "a phone has no final score");
  check(taken.has(T + "walks") || !shots, "nobody walked"); check(done[0] !== done[1] && done[1] > 0, `scores ${done}`); check(done.slice(2).every((x) => x === 0), `somebody who went out was paid: ${done}`); check(done.reduce((a, b) => a + b, 0) <= 1_000_000, `more than a million was paid: ${done}`);
  check(saw.has("Right") && (N < 3 || saw.has("You’r")), "a phone screen is missing"); console.log(`party of ${N} (${code}): ${asked} questions, the tank reached ${max}, paid ${done.join(", ")}`);
}
/** The song on the start screen, the background tune through the game, neither under the film. */
async function music() {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }), p = await b.newPage(); watch(p, "music");
  await p.addInitScript(() => { window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
    P.start = function (at = 0, ...a) { this.rec = { len: this.buffer.duration, loop: this.loop, on: true }; window.heard.push(this.rec); this.addEventListener("ended", () => { this.rec.on = false; }); return start.call(this, at, ...a); };
    P.stop = function (at = 0, ...a) { const r = this.rec, left = at - this.context.currentTime; if (r) { if (left > 5) setTimeout(() => { r.on = false; }, left * 1000); else r.on = false; } return stop.call(this, at, ...a); }; /* a song is told its own end when it starts */ });
  const on = () => p.evaluate(() => window.heard.filter((x) => x.on && x.len > 10).map((x) => `${x.len.toFixed(1)}${x.loop ? " loop" : ""}`).join(", "));
  const is = async (want, when) => { let got; for (let i = 0; i < 60; i++) { got = await on(); if (got === want) return; await p.waitForTimeout(200); } errors.push(`music: ${when} should be "${want}", was "${got}"`); };
  await p.goto(`${base}/?nobrief&nowelcome#/last-million`); await p.locator(".lobby-start").waitFor(); await p.mouse.click(5, 400); await p.waitForTimeout(2500);
  const lobby = (await on()).split(", ").filter((x) => x !== "34.3 loop").join(", "); check(lobby === "23.4", `music: the start screen should play "23.4", was "${lobby}"`); // the lounge loop is there but silent
  await p.locator(".lobby-start").click(); await is("11.5", "the film"); await p.locator(".film-skip").click(); await is("23.5 loop", "the game"); await p.locator(".lm-in.ask").waitFor({ timeout: 20000 }); await is("23.5 loop", "the first question");
  await p.evaluate(() => { location.hash = "#/"; }); await p.waitForTimeout(2500); check(!/23\.5|11\.5/.test(await on()), "music: leaving should stop the tune");
  await b.close(); console.log("music checked");
}
check(PRIZES.reduce((a, b) => a + b, 0) === 1_000_000, "the prizes do not add up to a million");
await Promise.all([(!only || only === "solo") && solo("solo", 6, 0, PRIZES.slice(0, 6).reduce((a, b) => a + b, 0)), (!only || only === "million") && solo("million", 0, 0, 1_000_000), (!only || only === "bust") && solo("bust", 0, 4, 0), (!only || only === "party") && group(), (!only || only === "music") && music()].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("The Last Million: all good");
