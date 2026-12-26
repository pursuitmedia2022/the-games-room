// One Take, Live at Eight: plays a solo show and a TV with phones to the end through the real Worker, tomatoes included
// (run `npm run dev:nologin` first). Usage: node tests/liveateight.mjs http://127.0.0.1:8787 [shots-dir] [solo|party] [phones, 2 to 8]
import { createRequire } from "node:module";
import { QUESTIONS } from "../site/js/data/questions.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 4), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); };
const ANSWER = new Map(Object.values(QUESTIONS).flat().map((q) => [q.q, q.a]));
const browser = await chromium.launch();
const fast = (ctx, speed) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, speed);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
const index = (q, opts, right) => { const i = opts.indexOf(ANSWER.get(q)); check(i >= 0, `no right answer on screen: ${q}`); return right ? i : (i + 1) % opts.length; };
/** The winner's film comes just before the scores. */
const winner = async (p, name) => { const f = p.locator('.film[aria-label^="The winner"]'); if (taken.has(name + "-seen") || !await f.count()) return; taken.add(name + "-seen"); await shot(p, name, 6000); await p.locator(".film-skip").click({ timeout: 3000 }).catch(() => check(false, "the winner's film ended by itself")); };
const state = (p) => p.evaluate(() => ({ q: document.querySelector(".ls-scr .question")?.textContent, live: !!document.querySelector("button.ls-ans:not(:disabled)"), o: [...document.querySelectorAll(".ls-ans")].map((x) => x.dataset.value), done: !!document.querySelector(".ls-ans.correct"), big: document.querySelector(".ls-big")?.textContent || "", over: !!document.querySelector(".result"), fly: !!document.querySelector(".ls-fly"), splat: !!document.querySelector(".ls-splat"), count: document.querySelector(".ls-count")?.textContent }));

async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 2); const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/?nobrief&nowelcome#/one-take`); await p.locator(".lobby-start").waitFor(); await shot(p, "solo-lobby", 400); await p.waitForTimeout(2500); await p.locator(".lobby-start").click();
  await p.locator(".film").waitFor({ timeout: 15_000 }); await shot(p, "solo-film", 3000); await p.locator(".film-skip").click({ timeout: 3000 }).catch(() => check(false, "the film ended by itself")); // the intro film, once each time the app is opened
  let last = "", asked = 0; const end = Date.now() + 75_000;
  while (Date.now() < end) {
    await winner(p, "solo-winfilm"); const s = await state(p); if (s.over) break;
    if (/^Live/.test(s.big)) await shot(p, "solo-title", 100); if (s.count === "2") await shot(p, "solo-count"); if (/Still/.test(s.big)) await shot(p, "solo-right", 700);
    if (/^Off/.test(s.big)) await shot(p, "solo-off", 700);
    if (s.live && s.q !== last) { last = s.q; asked++; await shot(p, "solo-question", 200); await p.locator(".ls-ans").nth(index(s.q, s.o, asked < 7)).click({ timeout: 2500 }).catch(() => {}); }
    else if (s.big && asked > 1 && asked < 7) await p.keyboard.press("Enter");
    await p.waitForTimeout(40);
  }
  check((await state(p)).over, "solo did not finish"); check(taken.has("solo-winfilm-seen"), "no winner's film after six right"); check(asked === 7, `solo asked ${asked} questions`); await shot(p, "solo-result", 900);
  const score = +(await p.locator(".big-score").first().textContent().catch(() => "0")).replace(/\D/g, ""); check(score > 1000, `solo score ${score}`);
  console.log(`solo: ${asked} questions, score ${score}`); await ctx.close();
}

async function group() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 2);
  const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c, 2); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click();
    await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph;
  }));
  await tv.goto(`${base}/?nobrief&nowelcome#/one-take`); await tv.waitForTimeout(2500); await tv.locator(".lobby-start").click(); await tv.locator(".film").waitFor({ timeout: 15_000 }); await shot(tv, "tv-film", 2500); await shot(phones[0], "phone-film"); await tv.keyboard.press("Enter");
  let asked = 0, inRound = 0, lastQ = "", threw = 0, hit = 0, rounds = 0, late = 0, was = ""; const end = Date.now() + 130_000;
  while (Date.now() < end) {
    await winner(tv, "tv-winfilm"); const t = await state(tv); if (t.over) break;
    if (t.count && was !== "count") { rounds++; inRound = 0; } was = t.count ? "count" : "";
    if (t.q && t.q !== lastQ) { lastQ = t.q; asked++; inRound++; }
    if (t.q && !t.done && inRound === 1) await shot(tv, "tv-question", 250); if (t.done && inRound === 2) await shot(tv, "tv-answer", 200); if (/^Off/.test(t.big)) await shot(tv, "tv-off", 500);
    if (/wins the round/.test(t.big)) await shot(tv, "tv-round", 300); if (/jammed/.test(t.big)) await shot(tv, "tv-jam", 300); if (t.fly) await shot(tv, "tv-fly"); if (t.splat) await shot(tv, "tv-splat");
    const answering = t.q && !t.done;
    await Promise.all(phones.map(async (ph, i) => {
      const s = await ph.evaluate(() => ({ q: document.querySelector(".pk-tiles:not(.locked)") && document.querySelector(".pk-q")?.textContent, o: [...document.querySelectorAll(".pk-tile .t")].map((x) => x.textContent), blur: !!document.querySelector(".la-splat"), crowd: !!document.querySelector(".la-crowd:not(.off)"), big: document.querySelector(".la-page .la-big")?.textContent || "" }));
      if (s.blur) { hit++; await shot(ph, "phone-hit", 60); }
      if (/^\+/.test(s.big)) await shot(ph, "phone-safe", 150); if (/^Off/.test(s.big)) await shot(ph, "phone-out", 500); if (/Lucky/.test(s.big)) await shot(ph, "phone-jam");
      if (s.crowd && answering && threw < 6) { await shot(ph, "phone-crowd", 80);
        const b = await ph.locator(".la-tom").boundingBox(), a = await ph.locator('.la-who:has-text("Ann") .la-chip').boundingBox(); if (!b || !a) return; const x = b.x + b.width / 2, y = b.y + b.height / 2; await ph.mouse.move(x, y); await ph.mouse.down(); const tx = a.x + a.width / 2 - x, ty = a.y + a.height / 2 - y; await ph.mouse.move(x + tx * .15, y + ty * .15, { steps: 3 }); await ph.mouse.move(x + tx * .5, y + ty * .5, { steps: 3 }); await ph.mouse.up(); threw++; }
      else if (s.q) { // each round: everyone but Ann falls in turn, last phone first; the second question of round one catches everybody
        const all = rounds === 1 && inRound === 2, slow = i === 0 && !hit && inRound > (rounds === 1 ? 3 : 2); if (slow && !s.blur && late++ < 60) return;
        const falls = all || (i > 0 && phones.length - i <= inRound - (rounds === 1 ? 2 : 0)); if (i === 1) await shot(ph, "phone-question");
        await ph.locator(".pk-tile").nth(index(s.q, s.o, !falls)).click({ timeout: 500, force: true }).catch(() => {}); }
    }));
    if (t.big && taken.size > 14) await tv.keyboard.press("Enter");
    await tv.waitForTimeout(30);
  }
  check((await state(tv)).over, "party did not finish"); check(taken.has("tv-winfilm-seen"), "no winner's film for the party"); check(rounds === 3, `party played ${rounds} rounds`); await shot(tv, "tv-result", 900);
  if (N > 2) { check(threw > 0, "nobody could throw a tomato"); check(hit > 0, "no tomato hit a phone"); }
  const done = await Promise.all(phones.map((ph) => ph.locator(".big-score").textContent({ timeout: 8000 }).catch(() => "none"))); check(!done.includes("none"), "a phone has no final score");
  check(+done[0].replace(/\D/g, "") > +done[1].replace(/\D/g, ""), `Ann never fell but scored ${done[0]} to ${done[1]}`);
  console.log(`party (${code}): ${rounds} rounds, ${asked} questions, ${threw} thrown, scores ${done.join(", ")}`);
}
await Promise.all([only !== "party" && solo(), only !== "solo" && group()].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Live at Eight: all good");
