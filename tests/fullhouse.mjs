// Full House: a solo game, a party that saves the hall and a party that loses it, played to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/fullhouse.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|down] [phones]
import { createRequire } from "node:module";
import { QUESTIONS } from "../site/js/data/questions.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], PHONES = Math.min(8, +process.argv[5] || 3);
const ANSWER = new Map(Object.values(QUESTIONS).flat().map((q) => [q.q, q.a]));
const browser = await chromium.launch(), errors = [];
const fast = (ctx, speed) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, speed);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set();
const shot = async (p, name) => { if (shots && !taken.has(name)) { taken.add(name); await p.waitForTimeout(/smash|talk|dotty|reg|question/.test(name) ? 280 : 60); await p.screenshot({ path: `${shots}/${name}.png` }); } };
// Right about 85% of the time (skill), so lines, misses and "goes back in the cage" all come up.
const choose = (q, opts, skill = 0.85) => { const a = ANSWER.get(q), i = opts.indexOf(a); if (i < 0) errors.push(`no right answer on screen for: ${q}`); return Math.random() < skill ? i : (i + 1) % opts.length; };
const check = (ok, what) => { if (!ok) errors.push(what); };

/** The winner's film, just before the end page. */
const won = new Set(), winFilm = async (p, name) => { const f = p.locator('.film[aria-label^="The winner"]'); if (won.has(name) || !await f.count()) return; won.add(name); await p.waitForTimeout(1500); await shot(p, `${name}-winfilm`); await p.locator(".film-skip").click({ timeout: 5000 }); };
const skipFilm = async (p) => { await p.locator(".film").waitFor({ timeout: 15_000 }); await p.waitForTimeout(500); await shot(p, "film"); await p.locator(".film-skip").click({ timeout: 3000 }); await p.locator(".film").waitFor({ state: "detached", timeout: 5000 }).catch(() => check(false, "Skip left the video on the screen")); };

async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 6);
  const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/?nobrief&nowelcome#/full-house`); await p.locator(".lobby-start").waitFor(); await p.waitForTimeout(400); await shot(p, "solo-lobby");
  await p.locator(".lobby-start").click(); await skipFilm(p); let last = "", asked = 0, dabs = 0;
  const end = Date.now() + 240_000;
  while (Date.now() < end && !(await p.locator(".result").count())) {
    await winFilm(p, "solo");
    const s = await p.evaluate(() => { const q = document.querySelector(".fh-board.ask .question"), b = [...document.querySelectorAll(".fh-ans")]; return { q: q?.textContent, live: b.some((x) => !x.disabled && !x.classList.contains("off")), o: b.map((x) => x.dataset.value), dab: !!document.querySelector(".fh-mine .fh-cell:not(:disabled)"), n: document.querySelector(".fh-hole .fh-ball")?.dataset.n, said: !!document.querySelector(".said"), miss: !!document.querySelector(".fh-cell.miss"), smash: !!document.querySelector(".fh-board.smash"), talk: document.querySelector(".fh-board.talk .fh-host img")?.src || "" }; });
    if (s.talk && !asked) await shot(p, /reg/.test(s.talk) ? "solo-reg" : "solo-dotty"); if (s.smash) await shot(p, "solo-smash");
    if (s.said) { if (!taken.has("solo-line")) await p.waitForTimeout(450); await shot(p, "solo-line"); } if (s.miss) await shot(p, "solo-miss");
    if (s.q && s.live && s.q !== last) { last = s.q; asked++; if (asked === 4) await shot(p, "solo-question"); await p.locator(".fh-ans").nth(choose(s.q, s.o)).click({ timeout: 800 }).catch(() => {}); if (asked === 4) await shot(p, "solo-answer"); }
    else if (s.dab && s.n) { await shot(p, "solo-dab"); await p.locator(".fh-mine .fh-cell", { hasText: new RegExp(`^${s.n}$`) }).click({ timeout: 800 }).then(() => dabs++).catch(() => {}); }
    await p.waitForTimeout(30);
  }
  check(await p.locator(".result").count(), "solo did not finish"); check(won.has("solo"), "solo: no winner's film"); check(dabs > 8, `solo only dabbed ${dabs}`);
  await p.waitForTimeout(500); await shot(p, "solo-result");
  console.log(`solo: ${asked} questions, ${dabs} dabs, score ${await p.locator(".big-score").first().textContent().catch(() => "?")}`); await ctx.close();
}

async function group(down) {
  const skill = down ? 0.2 : 0.8; let pinches = 0, smashes = 0, wasSmash = false, sawSign = false;
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 6);
  const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nobrief&nowelcome`);
const saved = () => (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, "");
  await tv.waitForFunction(() => /^[A-Z]{4}$/.test((Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, "")), null, { timeout: 15_000 });
  const code = await tv.evaluate(saved);
  const phones = [];
  for (const name of ["Ann", "Bea", "Cal", "Dot", "Eli", "Fran", "Gus", "Hal"].slice(0, PHONES)) {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c, 6); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click();
    await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); phones.push(ph);
  }
  await tv.goto(`${base}/?nobrief&nowelcome#/full-house`); await tv.locator(".lobby-start").click(); await skipFilm(tv);
  let asked = 0, lastQ = "", dabs = 0; const end = Date.now() + 280_000;
  while (Date.now() < end && !(await tv.locator(".result").count())) {
    await winFilm(tv, down ? "down" : "party");
    const t = await tv.evaluate(() => ({ q: document.querySelector(".fh-board.ask .question")?.textContent, ball: !!document.querySelector(".fh-hole .fh-ball"), said: !!document.querySelector(".said"), full: !!document.querySelector(".fh-bits"), smash: !!document.querySelector(".fh-board.smash"), sign: /pancake/.test(document.querySelector(".fh-board.smash")?.textContent || ""), loot: !!document.querySelector(".fh-loot"), swing: !!document.querySelector(".fh-gap.on"), hits: document.querySelector(".fh-room")?.dataset.at }));
    if (t.smash && !wasSmash) smashes++; wasSmash = t.smash; sawSign ||= t.sign;
    if (t.smash) await shot(tv, `tv-smash${t.sign ? "-end" : t.hits}`); if (t.loot) await shot(tv, "tv-pinch");
    if (t.q && t.q !== lastQ) { lastQ = t.q; asked++; } if (asked > 7 && t.q) { if (!taken.has("tv-question")) await tv.waitForTimeout(350); await shot(tv, "tv-question"); } if (asked > 7 && t.ball) { if (!taken.has("tv-ball")) await tv.waitForTimeout(550); await shot(tv, "tv-ball"); } if (t.said) { const n = t.full ? "tv-full" : "tv-line"; if (!taken.has(n)) await tv.waitForTimeout(450); await shot(tv, n); }
    await Promise.all(phones.map(async (ph, i) => {
      const s = await ph.evaluate(() => ({ q: document.querySelector(".pk-tiles:not(.locked)") && document.querySelector(".pk-q")?.textContent, o: [...document.querySelectorAll(".pk-tile .t")].map((x) => x.textContent), dab: !!document.querySelector(".fh-cell:not(:disabled)"), n: document.querySelector(".fh-ptop .fh-ball")?.dataset.n, miss: !!document.querySelector(".fh-cell.miss"), lit: !!document.querySelector(".fh-cell.lit"), take: !!document.querySelector(".fh-take button:not(:disabled)"), jolt: !!document.querySelector(".fh-phone.jolt") }));
      if (s.take) { await shot(ph, "phone-pinch"); await ph.locator(".fh-take button").first().click({ timeout: 500 }).then(() => pinches++).catch(() => {}); return; } if (s.jolt) await shot(ph, "phone-jolt");
      if (s.miss) await shot(ph, "phone-miss"); if (s.lit) await shot(ph, "phone-line");
      if (s.q) { if (asked > 3) await shot(ph, "phone-question"); await ph.locator(".pk-tile").nth(choose(s.q, s.o, skill)).click({ timeout: 500 }).catch(() => {}); }
      else if (s.dab && !(i === 2 && Math.random() < 0.8)) { if (asked > 5) await shot(ph, "phone-dab"); await ph.locator(".fh-cell", { hasText: new RegExp(`^${s.n}$`) }).click({ timeout: 500 }).then(() => dabs++).catch(() => {}); }
    }));
    await tv.waitForTimeout(30);
  }
  check(await tv.locator(".result").count(), "party did not finish"); check(won.has(down ? "down" : "party") !== down, down ? "a winner's film after the hall came down" : "no winner's film for the party"); check(down ? smashes > 3 : dabs > 14, `party dabbed ${dabs}, ${smashes} hits`);
  await tv.waitForTimeout(500); await shot(tv, "tv-result"); if (down) check(sawSign, "the hall should have come down"); else check(pinches > 0, "nobody pinched a number");
  const done = await Promise.all(phones.map((ph) => ph.locator(".big-score").textContent({ timeout: 8000 }).catch(() => "none"))); check(!done.includes("none"), "a phone has no final score");
  console.log(`${down ? "hall lost" : "party"} (${code}): ${asked} questions, ${dabs} dabs, ${pinches} pinches, ${smashes} hits, scores ${done.join(", ")}`);
}
await Promise.all([(!only || only === "solo") && solo(), (!only || only === "party") && group(false), (!only || only === "down") && group(true)].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Full House: all good");
