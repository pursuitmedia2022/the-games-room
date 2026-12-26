// Double Bill: plays solo runs and a TV with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/doublebill.mjs http://127.0.0.1:8787 [shots-dir] [solo|dinner|party|shapes|music|film] [phones, 2 to 8]
import { createRequire } from "node:module";
import { PAIRS } from "../site/js/data/doublebill.js";
import { EVENTS } from "../site/js/data/timeline.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); };
const YEAR = new Map(EVENTS.map((e) => [e.e, e.y])), ANSWER = new Map(PAIRS.flatMap((p) => [[p.q + p.l + p.r, p.a], [p.q + p.r + p.l, p.a && (p.a === "l" ? "r" : "l")]])); // the game swaps the sides at random
const rightSide = ([q, l, r]) => (q === "Which came first?" && YEAR.has(l) && YEAR.has(r) ? (YEAR.get(l) < YEAR.get(r) ? "l" : "r") : ANSWER.get(q + l + r)); // null = both hold
const num = (t) => +(t || "").replace(/\D/g, ""), flip = (s) => (s === "l" ? "r" : "l");
const browser = await chromium.launch(), K = 2.5;
const fast = (ctx) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, K);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
const state = (p) => p.evaluate(() => { const box = document.querySelector(".db-box")?.getBoundingClientRect(), k = box ? box.width / document.querySelector(".db-box").offsetWidth : 1;
  return { q: document.querySelector(".db-in .question")?.textContent, l: document.querySelector(".db-sign.l .label")?.textContent, r: document.querySelector(".db-sign.r .label")?.textContent, live: !!document.querySelector("button.db-sign:not(:disabled)"), said: !!document.querySelector(".db-in.say"), final: !!document.querySelector(".db-in.final"),
    big: document.querySelector(".db-big")?.textContent || "", over: !!document.querySelector(".result"), kick: document.querySelector(".db-k")?.textContent || "", scores: [...document.querySelectorAll(".db-cell > b")].map((b) => +b.textContent.replace(/\D/g, "")), wet: document.querySelectorAll(".wet").length, gerald: !!document.querySelector(".db-gerald.chomp"), scene: document.querySelector(".db-scene:not(.out)")?.dataset.scene,
    spill: [...document.querySelectorAll(".db-board .label, .db-in .question")].some((e) => e.scrollHeight > e.clientHeight + parseFloat(getComputedStyle(e).fontSize) * .3 || e.scrollWidth > e.clientWidth + 1) || (box && !document.querySelector(".final") && box.height / k > 262) }; });

/** Counts the scenes as they come and photographs each kind once, a moment in. Returns true while one is on. */
const scenes = (who) => { const seen = {}; let on = null; return { seen, async look(p, now) { if (now !== on) { on = now; if (now) { seen[now] = (seen[now] || 0) + 1; await shot(p, `${who}-scene-${now}`, { gulp: 800, toss: 900, inside: 1080, chat: 700, treasure: 3700 }[now]); if (now === "chat" && seen.chat === 2) await p.keyboard.press("Enter"); } } return !!now; } }; };
const eaten = (s) => (s.gulp || 0) + (s.toss || 0) + (s.inside || 0);
/** Press Start, and skip the intro film. */
const begin = async (p) => { await p.locator(".lobby-start").click(); await p.locator(".film-skip").waitFor({ timeout: 30_000 }); await p.keyboard.press("Escape"); };

/** Solo: miss every question from number missFrom on (0 = never). */
async function solo(name, missFrom) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); const p = await ctx.newPage(); watch(p, name);
  await p.goto(`${base}/?nowelcome#/double-bill`); await p.locator(".lobby-start").waitFor(); if (name === "solo") await shot(p, "solo-lobby", 400); await begin(p);
  let last = "", asked = 0; const acts = scenes(name), end = Date.now() + 150_000;
  while (Date.now() < end) {
    const s = await state(p); if (s.over) break; if (await acts.look(p, s.scene)) { await p.waitForTimeout(30); continue; } check(!s.spill, `${name}: words do not fit: ${s.q || s.big} ${s.l} / ${s.r}`);
    if (s.live && s.q + s.l !== last) {
      last = s.q + s.l; asked++; const a = rightSide([s.q, s.l, s.r]); check(a !== undefined, `unknown question on screen: ${s.q} ${s.l} / ${s.r}`);
      if (asked === 2) await shot(p, `${name}-question`, 200);
      const go = missFrom && asked >= missFrom ? flip(a || "l") : a || "l"; if (asked % 2) await p.locator(`.db-sign.${go}`).click({ timeout: 2000 }).catch(() => {}); else await p.keyboard.press(go === "l" ? "ArrowLeft" : "ArrowRight");
    } else if (s.final) await shot(p, `${name}-final`, 500);
    else if (s.gerald) await shot(p, `${name}-gerald`, 60);
    else if (s.said) { if (asked === 3) await shot(p, `${name}-across`, 250); await p.keyboard.press("Enter"); }
    await p.waitForTimeout(30);
  }
  check((await state(p)).over, `${name} did not finish`); await shot(p, `${name}-result`, 900);
  check(missFrom ? eaten(acts.seen) === 3 && !acts.seen.treasure : !eaten(acts.seen) && acts.seen.chat === 5 && acts.seen.treasure === 1, `${name}: scenes ${JSON.stringify(acts.seen)}`); console.log(name, "scenes", JSON.stringify(acts.seen));
  const score = num(await p.locator(".big-score").first().textContent().catch(() => ""));
  if (missFrom) check(asked <= missFrom + 3, `${name} went on after three falls (${asked} questions)`); else check(asked === 12 && score > 370, `${name}: ${asked} questions, ${score}`);
  check(score % 10 === 0, `${name}: ${score} is not a whole ten`); console.log(`${name}: ${asked} questions, ${score}`); await ctx.close();
}

/** A party. Everybody runs the wrong way first; then who switches changes each round. The last phone sometimes never runs. */
async function group() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx);
  const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const NAMES = ["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N), phones = await Promise.all(NAMES.map(async (name) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click();
    await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph;
  }));
  await tv.goto(`${base}/?nowelcome#/double-bill`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await begin(tv);
  const T = `tv${N}-`, want = phones.map(() => 0), saw = new Set(), plan = [(i) => i % 2 === 0, (i) => i < 1, () => true, () => false, (i) => i !== 1, (i) => i > 2 || i === 0]; let asked = 0, last = "", settled = true; const acts = scenes(`tv${N}`), end = Date.now() + 260_000;
  while (Date.now() < end) {
    const t = await state(tv); if (t.over) break; if (await acts.look(tv, t.scene)) { await tv.waitForTimeout(30); continue; } check(!t.spill, `TV: words do not fit: ${t.q || t.big} ${t.l} / ${t.r}`);
    if (t.q && t.q + t.l !== last && t.scores.length === N) {
      last = t.q + t.l; asked++; settled = false; const a = rightSide([t.q, t.l, t.r]), lastOne = asked === 12; check(a !== undefined, `unknown question: ${t.q}`);
      const ok = plan[(asked - 1) % plan.length], idle = asked === 3 && N > 2 ? N - 1 : -1, safe = phones.map((_, i) => i !== idle && (a === null || ok(i))), k = safe.filter(Boolean).length;
      phones.forEach((_, i) => { want[i] = safe[i] ? want[i] + 10 * Math.ceil(12 / k) * (lastOne ? 2 : 1) : Math.floor(want[i] / 20) * 10; });
      await Promise.all(phones.map((ph) => ph.waitForFunction((q) => document.querySelector(".db-pad:not(.held) .pk-q")?.textContent === q[0] && document.querySelector(".db-side.l .db-plank span:last-child")?.textContent === q[1], [t.q, t.l], { timeout: 4000 }))).catch(() => errors.push(`a phone never got question ${asked}`));
      if (asked === 1) await shot(phones[0], "phone-start", 150);
      const run = (i, s, tap) => tap ? phones[i].locator(`.db-side.${s}`).tap({ timeout: 3000 }) : phones[i].evaluate((s) => { const e = document.querySelector(".db-pad"), d = s === "l" ? -1 : 1, at = (t, x) => e.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1, clientX: x, clientY: 300 })); e.setPointerCapture = () => {}; at("pointerdown", 190); for (const j of [1, 2, 3]) at("pointermove", 190 + d * 30 * j); at("pointerup", 190 + d * 90); }, s);
      const bluff = phones.map((_, i) => i !== idle && i > 0 && (asked + i) % 3 === 0), to = (i) => (safe[i] ? a || "l" : flip(a || "l")); // these run the other way first, then switch. The first phone goes last, so the three-second rush cannot start before they have.
      await Promise.all(phones.map((_, i) => (i === idle || !i ? null : run(i, bluff[i] ? flip(to(i)) : to(i), i % 2))).filter(Boolean)).catch((e) => errors.push(`run: ${e.message.split("\n")[0]}`));
      await tv.waitForTimeout(asked === 2 ? 330 : 60); if (asked === 2 || asked === 6) await shot(tv, `${T}bridges${asked}`); if (asked === 2) await shot(phones[0], "phone-running");
      await Promise.all(phones.map((_, i) => (bluff[i] ? run(i, to(i), i % 2) : null)).filter(Boolean)).catch((e) => errors.push(`switch: ${e.message.split("\n")[0]}`));
      if (asked % 4 === 0) { await run(0, flip(to(0)), false); await run(0, to(0), false); } else await run(0, to(0), false); // now and then it changes its mind in the rush itself
      if (asked === 3 && a !== null) await shot(tv, `${T}all-on-one`, 420); if (asked === 5) await shot(tv, `${T}rush`, 250);
    }
    if (t.gerald && asked === 2) await shot(tv, `${T}gerald`, 130); if (t.gerald && asked === 4) await shot(tv, `${T}all-wet`, 120);
    if (t.said && !settled) { settled = true; await tv.waitForTimeout(1300); if (asked === 1) { await shot(phones[0], "phone-safe"); await shot(phones[1], "phone-fell"); await shot(tv, `${T}news`); }
      const by = await tv.evaluate(() => Object.fromEntries([...document.querySelectorAll(".db-cell")].map((c) => [c.children[1].textContent, +c.querySelector("b").textContent.replace(/\D/g, "")]))), now = NAMES.map((n) => by[n.slice(0, 16)]); check(now.join() === want.join(), `after ${asked}: TV shows ${now}, expected ${want}`); }
    for (const [i, ph] of phones.entries()) if (settled) { const b = await ph.locator(".db-page .db-big").first().textContent({ timeout: 50 }).catch(() => ""); if (b) saw.add(b.replace(/\d+/, "#")); if (b === "It’s yours!") await shot(ph, "phone-won"); if (b === "So close") await shot(ph, "phone-over"); void i; if (asked < 12) break; }
    if (t.final) await shot(tv, `${T}final`, 700); else if (t.said && settled) await tv.keyboard.press("Enter");
    await tv.waitForTimeout(30);
  }
  check(acts.seen.chat === 5 && acts.seen.treasure === 1 && Math.min(acts.seen.gulp || 0, acts.seen.toss || 0, acts.seen.inside || 0) > 0, `party scenes ${JSON.stringify(acts.seen)}`); console.log("party scenes", JSON.stringify(acts.seen));
  check((await state(tv)).over, "party did not finish"); check(asked === 12, `party asked ${asked} questions`); await shot(tv, `${T}result`, 1200);
  const done = await Promise.all(phones.map((ph) => ph.locator(".big-score").textContent({ timeout: 8000 }).then(num).catch(() => -1))); check(done.join() === want.join(), `phones finished on ${done}, expected ${want}`);
  console.log(`party of ${N} (${code}): ${asked} questions, ${done.join(", ")}; phone pages ${[...saw].join(" | ")}`);
}
/** The first question on other screen shapes, to look at. */
async function shapes() {
  await Promise.all([[1280, 720], [1280, 800], [1024, 768], [2560, 1080], [1920, 1080], [844, 390]].map(async ([width, height]) => {
    const ctx = await browser.newContext({ viewport: { width, height }, ...(height < 500 ? { hasTouch: true, isMobile: true } : {}) }); await fast(ctx); const p = await ctx.newPage(); watch(p, `${width}x${height}`);
    await p.goto(`${base}/?nowelcome#/double-bill`); await p.locator(".lobby-start").waitFor(); await begin(p); await p.locator("button.db-sign.l").waitFor({ timeout: 20_000 }); await p.waitForTimeout(300);
    const out = await p.evaluate(() => { const bot = document.querySelector(".nr-bot")?.getBoundingClientRect(), floor = bot && bot.height && bot.top > innerHeight / 2 ? bot.top : innerHeight; return [...document.querySelectorAll(".db-box, .db-tally, .db-sign")].filter((e) => { const r = e.getBoundingClientRect(); return r.left < 4 || r.right > innerWidth - 4 || r.top < 4 || r.bottom > floor; }).map((e) => e.className); });
    check(!out.length, `${width}x${height}: off the screen: ${out}`); await shot(p, `shape-${width}x${height}`); await ctx.close();
  })); console.log("shapes looked at");
}
/** Before the intro film the start screen has the background tune; the film sings its own song with nothing else under it; the tune loops under the game;
 *  the second time round there is no film and the start screen sings. full = watch the film to its end instead of skipping it. */
async function music(full) {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }), p = await b.newPage(); watch(p, "music");
  await p.addInitScript(() => { window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
    P.start = function (at = 0, ...a) { this.rec = { len: this.buffer.duration, loop: this.loop, on: true }; window.heard.push(this.rec); this.addEventListener("ended", () => { this.rec.on = false; }); return start.call(this, at, ...a); };
    P.stop = function (...a) { if (this.rec) this.rec.on = false; return stop.apply(this, a); }; });
  const on = () => p.evaluate(() => window.heard.filter((x) => x.on && x.len > 20).map((x) => `${x.len.toFixed(1)}${x.loop ? " loop" : ""}`).join(", "));
  const is = async (want, when) => { let got; for (let i = 0; i < 60; i++) { got = await on(); if (got === want) return; await p.waitForTimeout(200); } errors.push(`music: ${when} should be "${want}", was "${got}"`); };
  await p.goto(`${base}/?nowelcome#/double-bill`); await p.locator(".lobby-start").waitFor(); await p.mouse.click(5, 400); await p.waitForTimeout(2500);
  const lobby = async (want, when) => { const got = (await on()).split(", ").filter((x) => x !== "34.3 loop").join(", "); check(got.replace(" loop", "") === want, `music: ${when} should have "${want}", had "${got}"`); }; // the lounge loop is there but silent
  await lobby("71.5", "the start screen before the film"); await p.locator(".lobby-start").click(); await is("31.2", "the film"); check(await p.locator(".film").count() === 1, "music: the film should be on");
  if (full) { const t = Date.now(); await p.locator(".film").waitFor({ state: "detached", timeout: 60_000 }); check(Date.now() - t > 25_000, "film: over too soon"); } else await p.locator(".film-skip").click();
  await is("71.5 loop", "the game"); await p.locator(".db-in.ask").waitFor({ timeout: 20000 }); await is("71.5 loop", "the first question");
  await p.evaluate(() => { location.hash = "#/"; }); await p.waitForTimeout(2500); check(!/71\.5|31\.2/.test(await on()), "music: leaving should stop the tune");
  if (!full) { await p.evaluate(() => { location.hash = "#/double-bill"; }); await p.locator(".lobby-start").waitFor(); await p.waitForTimeout(2500); await lobby("31.2", "the start screen the second time"); await p.locator(".lobby-start").click(); await p.locator(".db-in").first().waitFor({ timeout: 15_000 }); check(await p.locator(".film").count() === 0, "film: played a second time"); }
  await b.close(); console.log(full ? "film watched to the end" : "music checked");
}

await Promise.all([(!only || only === "music") && music(), only === "film" && music(true), (!only || only === "solo") && solo("solo", 0), (!only || only === "dinner") && solo("dinner", 4), (!only || only === "party") && group(), (!only || only === "shapes") && shapes()].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Double Bill: all good");
