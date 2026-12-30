// The Last Million: plays solo runs and a TV with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/lastmillion.mjs http://127.0.0.1:8787 [shots-dir] [solo|double|broke|party|piles|music] [phones, 2 to 8]
import { createRequire } from "node:module";
import { QUESTIONS } from "../site/js/data/questions.js";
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
const state = (p) => p.evaluate(() => { const big = (e, slack = 2) => e.scrollWidth > e.clientWidth + slack; return { q: document.querySelector(".lm-in .question")?.textContent, live: !!document.querySelector("button.lm-ans:not(:disabled)"), o: [...document.querySelectorAll(".lm-ans")].map((x) => x.dataset.value), done: !!document.querySelector(".lm-ans.correct"),
  big: document.querySelector(".lm-big")?.textContent || "", choose: !!document.querySelector(".lm-in.choose"), cards: document.querySelectorAll("button.lm-stake").length, final: !!document.querySelector(".lm-in.final"), over: !!document.querySelector(".result"), scene: document.querySelector(".lm-gallery")?.dataset.scene || "", said: !!document.querySelector(".lm-said.on"),
  no: document.querySelector(".lm-plaque.l")?.textContent || "", sums: [...document.querySelectorAll(".lm-sum")].map((x) => x.textContent), wide: [...document.querySelectorAll(".lm-sum")].filter((x) => { const r = document.createRange(); r.selectNodeContents(x); return r.getBoundingClientRect().width > x.closest(".lm-face").getBoundingClientRect().width - 8; }).map((x) => x.textContent), cut: [...document.querySelectorAll(".lm-ans .label")].some((e) => big(e) || e.scrollHeight > e.clientHeight + 4) }; });
/** Nothing that is said about the question may sit on somebody's hat. */
const clash = (p) => p.evaluate(() => { const b = document.querySelector(".lm-answers")?.getBoundingClientRect(); return b ? [...document.querySelectorAll(".lm-chip")].filter((c) => { const r = c.getBoundingClientRect(); return r.top < b.bottom && r.right > b.left && r.left < b.right; }).length : 0; });

let SOLO = 10_000; for (let i = 0; i < 15; i++) SOLO += Math.floor(SOLO / 200) * 100;

/** Solo: always goes for `stake` ("tenth", "half", "double") and gets every question right, or every one wrong. */
async function solo(name, stake, right, want) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); await ctx.addInitScript((t) => localStorage.setItem("gamesroom:table", t), `-${process.pid}-${name}`); /* a table of its own, or the three runs meet each other */ const p = await ctx.newPage(); watch(p, name);
  await p.goto(`${base}/app/?nobrief&nowelcome#/last-million`); await p.locator(".lobby-start").waitFor(); if (name === "solo") await shot(p, "solo-lobby", 400); await p.locator(".lobby-start").click(); await p.locator(".fp .lobby-start").click({ timeout: 3000 }).catch(() => {}); // on your own you play online: start without waiting for anybody (tests/homes.mjs has the rest)
  let last = "", asked = 0; const end = Date.now() + 100_000, scenes = new Set();
  while (Date.now() < end) {
    if (await filmed(p, `${name}-`, asked)) continue;
    const s = await state(p); if (s.over) break; check(!s.cut, `${name}: an answer does not fit: ${s.o}`); check(!s.wide.length, `${name}: too wide for the paddle: ${s.wide}`);
    if (s.scene) { if (!scenes.has(s.scene) && s.said) { await shot(p, `${name}-scene-${s.scene}`, 300); scenes.add(s.scene); } if (scenes.has(s.scene)) await p.keyboard.press("Enter"); }
    else if (s.live && s.q !== last) { last = s.q; asked++; if ([2, 9, 14].includes(asked)) { await p.waitForTimeout(400); await shot(p, `${name}-question${asked}`, 0); } check(!await clash(p), `${name}: somebody stands in the answers at question ${asked}`); await p.locator(".lm-ans").nth(index(s.q, s.o, right)).click({ timeout: 2500 }).catch(() => {}); }
    else if (s.choose && s.cards) { if (asked === 5) await shot(p, `${name}-choose`, 200); await p.locator(`button.lm-stake.${stake}`).click({ timeout: 1500 }).catch(() => {}); }
    else if (s.final) await shot(p, `${name}-final`, 700);
    else if (s.done && asked === 6) { await shot(p, `${name}-paid`, 900); await p.keyboard.press("Enter"); }
    else if (asked && s.done) await p.keyboard.press("Enter");
    await p.waitForTimeout(40);
  }
  check((await state(p)).over, `${name} did not finish`); await shot(p, `${name}-result`, 900); check(asked === 15, `${name}: ${asked} questions, not 15`);
  check(films.has(`${name}-intro`) && films.has(`${name}-win`), `${name}: wrong films: ${[...films]}`);
  const score = await p.evaluate(() => { const r = [...document.querySelectorAll(".result .scoreboard:not(.hiscores) tr")].find((x) => /Player/.test(x.textContent)); return r ? +r.lastElementChild.textContent.replace(/\D/g, "") : -1; }), rows = await p.locator(".result .scoreboard:not(.hiscores) tr").count(); check(rows === 6, `${name}: ${rows} players on the end page, not 6`);
  check(score === want, `${name}: finished on ${score}, not ${want}`);
  if (name === "double") { const sent = await p.evaluate(async (n) => (await fetch("/api/scores/last-million", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Test", score: n }) })).status, want); check(sent === 200, `the board refused ${want} (${sent})`); check(scenes.has("lamp") || scenes.has("delivery"), `double: no cut scenes: ${[...scenes]}`); }
  console.log(`${name}: ${asked} questions, ${score}, cut scenes: ${[...scenes].join(", ") || "none"}`); await ctx.close();
}

/** A party: each phone has its own habit (which stake, how often right). What the TV pays is worked out again here. */
async function group() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx);
  const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click();
    await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph;
  }));
  await tv.goto(`${base}/app/?nobrief&nowelcome#/last-million`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click();
  const pstate = (ph) => ph.evaluate(() => ({ q: document.querySelector(".pk-q")?.textContent, o: [...document.querySelectorAll(".pk-tiles:not(.locked) .pk-tile .t")].map((x) => x.textContent), choose: !!document.querySelector(".lp-choose") && !document.querySelector(".lp-btn.hit"), page: document.querySelector(".lp-page")?.textContent || "", tall: document.documentElement.scrollHeight > innerHeight + 4 }));
  const HABIT = [["double", 1], ["double", .7], ["half", .8], ["half", .6], ["double", .4], ["tenth", .9], ["double", .5], ["half", 0]], pile = phones.map(() => 10_000), down = (n) => Math.max(100, Math.floor(n / 100) * 100), add = (i) => ({ tenth: down(pile[i] / 10), half: down(pile[i] / 2), double: pile[i] })[HABIT[i][0]];
  let asked = 0, last = ""; const end = Date.now() + 170_000, T = `tv${N}-`, saw = new Set(), scenes = new Set(), done = phones.map(() => "");
  while (Date.now() < end) {
    if (await filmed(tv, `tv${N}-`, asked)) continue;
    const t = await state(tv); if (t.over) break; check(!t.cut, `TV: an answer does not fit: ${t.o}`); check(!t.wide.length, `TV: too wide for the paddle: ${t.wide}`);
    if (t.q && t.q !== last && !t.done) { last = t.q; asked++; if (asked > 1) check(!await clash(tv), `TV: somebody stands in the answers at question ${asked}`); }
    if (t.choose && asked === 3) await shot(tv, T + "choose", 100); if ([2, 8, 14].includes(asked) && t.q && !t.done) await shot(tv, T + "question" + asked, 150);
    if (t.done && asked === 9) await shot(tv, T + "paid", 900); if (t.final) await shot(tv, T + "final", 700);
    if (t.scene) { if (!scenes.has(t.scene) && t.said) { await shot(tv, T + "scene-" + t.scene, 300); scenes.add(t.scene); } if (scenes.has(t.scene)) await tv.keyboard.press("Enter"); }
    await Promise.all(phones.map(async (ph, i) => {
      const s = await pstate(ph).catch(() => null); if (!s) return; check(!s.tall, `phone ${i}: the page scrolls: ${s.page || s.q || "choose"}`);
      if (s.page) { saw.add(s.page[0]); if (/^\+/.test(s.page)) await shot(ph, "phone-up"); if (/^−/.test(s.page)) await shot(ph, "phone-down"); }
      if (s.choose) { if (i === 0 && asked === 3) await shot(ph, "phone-choose", 100); await ph.locator(".lp-btn." + HABIT[i][0]).click({ timeout: 800 }).catch(() => {}); }
      else if (s.q && s.o.length && done[i] !== s.q) { if (i === 0) await shot(ph, "phone-question"); const right = Math.random() < HABIT[i][1]; const ok = await ph.locator(".pk-tile").nth(index(s.q, s.o, right)).click({ timeout: 900, force: true }).then(() => true, () => false); if (ok) { done[i] = s.q; pile[i] = right ? pile[i] + add(i) : down(pile[i] - add(i) / 2); } }
    }));
    if (asked > 1 && t.done) await tv.keyboard.press("Enter");
    await tv.waitForTimeout(30);
  }
  check((await state(tv)).over, "party did not finish"); check(asked === 15, `party asked ${asked} questions`); await shot(tv, T + "result", 1200);
  const got = await Promise.all(phones.map((ph) => ph.locator(".big-score").textContent({ timeout: 8000 }).then(num).catch(() => -1)));
  check(got.every((x, i) => x === pile[i]), `paid ${got}, should be ${pile}`); check(saw.has("+") && saw.has("−"), "a phone screen is missing"); if (shots) check(scenes.size > 1, `cut scenes: ${[...scenes]}`);
  console.log(`party of ${N} (${code}): ${asked} questions, cut scenes: ${[...scenes].join(", ")}, paid ${got.join(", ")}`);
}
/** The piles only ever grow with the money, and never reach the answers. */
async function piles() {
  const p = await browser.newPage(); await p.goto(`${base}/app/?nobrief&nowelcome`);
  const bad = await p.evaluate(async () => { const { pilesFor } = await import("/js/lib/vault.js"), out = []; let was = 0; for (let n = 100; n < 4e8; n = Math.ceil(n * 1.07)) { const l = pilesFor(n), sum = l.reduce((a, x) => a + x.high, 0) + l.length * 60 + l[0].pic * 40; if (sum < was - 30) out.push(`${n} shrinks`); if (l[0].high > 268) out.push(`${n} is too tall`); if (l.length > 3) out.push(`${n}: ${l.length} piles`); was = sum; } return out; });
  check(!bad.length, `piles: ${bad.join(", ")}`); await p.close(); console.log("piles checked");
}
/** The song on the start screen, the background tune through the game, neither under the film. */
async function music() {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }), p = await b.newPage(); watch(p, "music");
  await p.addInitScript(() => { window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
    P.start = function (at = 0, ...a) { this.rec = { len: this.buffer.duration, loop: this.loop, on: true }; window.heard.push(this.rec); this.addEventListener("ended", () => { this.rec.on = false; }); return start.call(this, at, ...a); };
    P.stop = function (at = 0, ...a) { const r = this.rec, left = at - this.context.currentTime; if (r) { if (left > 5) setTimeout(() => { r.on = false; }, left * 1000); else r.on = false; } return stop.call(this, at, ...a); }; /* a song is told its own end when it starts */ });
  const on = () => p.evaluate(() => window.heard.filter((x) => x.on && x.len > 10).map((x) => `${x.len.toFixed(1)}${x.loop ? " loop" : ""}`).join(", "));
  const is = async (want, when) => { let got; for (let i = 0; i < 60; i++) { got = await on(); if (got === want) return; await p.waitForTimeout(200); } errors.push(`music: ${when} should be "${want}", was "${got}"`); };
  await p.goto(`${base}/app/?nobrief&nowelcome#/last-million`); await p.locator(".lobby-start").waitFor(); await p.mouse.click(5, 400); await p.waitForTimeout(2500);
  const lobby = (await on()).split(", ").filter((x) => x !== "34.3 loop").join(", "); check(lobby === "23.4", `music: the start screen should play "23.4", was "${lobby}"`); // the lounge loop is there but silent
  await p.locator(".lobby-start").click(); await p.locator(".fp .lobby-start").click({ timeout: 3000 }).catch(() => {}); await is("11.8", "the film"); await p.locator(".film-skip").click(); await is("23.5 loop", "the game"); await p.locator(".lm-in.choose").waitFor({ timeout: 20000 }); await is("23.5 loop", "the first question");
  await p.evaluate(() => { location.hash = "#/"; }); await p.waitForTimeout(2500); check(!/23\.5|11\.5/.test(await on()), "music: leaving should stop the tune");
  await b.close(); console.log("music checked");
}
const run = (k) => !only || only === k;
await Promise.all([run("solo") && solo("solo", "half", true, SOLO), run("double") && solo("double", "double", true, 10_000 * 2 ** 15), run("broke") && solo("broke", "double", false, 100), run("party") && group(), run("piles") && piles(), run("music") && music()].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("The Last Million: all good");
