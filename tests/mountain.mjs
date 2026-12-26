// Get Off My Mountain!: plays solo runs and a TV with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/mountain.mjs http://127.0.0.1:8787 [shots-dir] [solo|goat|party|shapes] [phones, 2 to 8]
import { createRequire } from "node:module";
import { QUESTIONS } from "../site/js/data/questions.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 4), errors = [], ID = "get-off-my-mountain";
const check = (ok, what) => { if (!ok) errors.push(what); };
const ANSWER = new Map(Object.values(QUESTIONS).flat().map((q) => [q.q, q.a])), num = (t) => +(t || "").replace(/\D/g, "");
const browser = await chromium.launch(), K = 2.5;
const fast = (ctx) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, K);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
/** The intro and the winner's film: looked at for a moment, then skipped. True if one was on. */
const film = async (p) => { const b = p.locator(".film:not(.out) .film-skip"); if (!await b.count()) return false; await p.locator(".film:not(.out)").locator("canvas, video").first().waitFor({ timeout: 5000 }).catch(() => {}); await p.waitForTimeout(300); await b.click({ timeout: 3000 }).catch(() => {}); await p.locator(".film:not(.out)").waitFor({ state: "detached", timeout: 5000 }).catch(() => {}); return true; };
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
const index = (q, opts, right) => { const i = opts.indexOf(ANSWER.get(q)); check(i >= 0, `no right answer on screen: ${q}`); return right ? i : (i + 1) % opts.length; };
const state = (p) => p.evaluate(() => ({ q: document.querySelector(".gm-in .question")?.textContent, live: !!document.querySelector("button.gm-ans:not(:disabled)"), o: [...document.querySelectorAll(".gm-ans")].map((x) => x.dataset.value), done: !!document.querySelector(".gm-ans.correct"),
  big: document.querySelector(".gm-big")?.textContent || "", final: !!document.querySelector(".gm-in.final"), over: !!document.querySelector(".cs-page, .cashier, .es, .result"), say: document.querySelector(".gm-plank.m")?.textContent, butting: document.querySelector(".gm-goat")?.dataset.mood === "charge",
  spill: [...document.querySelectorAll(".gm-in, .gm-ans .label, .gm-in .question, .gm-plank span, .gm-plank b, .gm-plank small")].filter((e) => e.scrollHeight > e.clientHeight + 8 || e.scrollWidth > e.clientWidth + 2).map((e) => `${e.className || e.tagName}: ${e.textContent}`) }));

/** Solo. good(n) = is the nth question answered right? */
async function solo(name, good, want) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); const p = await ctx.newPage(); watch(p, name);
  await p.goto(`${base}/?nowelcome#/${ID}`); await p.locator(".lobby-start").waitFor(); if (name === "solo") await shot(p, "solo-lobby", 500); await p.locator(".lobby-start").click();
  let last = "", asked = 0, n = 0; const end = Date.now() + 110_000;
  while (Date.now() < end) {
    const s = await state(p); if (s.over) break; if (await film(p)) { n++; continue; } check(!s.spill.length, `${name}: words do not fit: ${s.spill}`);
    if (s.live && s.q !== last) { last = s.q; asked++; if (asked === 3) await shot(p, `${name}-question`, 250); await p.locator(".gm-ans").nth(index(s.q, s.o, good(asked))).click({ timeout: 2500 }).catch(() => {}); }
    else if (s.butting) await shot(p, `${name}-butt`, 120);
    else if (s.final) await shot(p, `${name}-final`, 500);
    else if (asked && s.big) { await shot(p, `${name}-news${good(asked) ? "-right" : "-wrong"}`, 200); await p.keyboard.press("Enter"); }
    await p.waitForTimeout(40);
  }
  check((await state(p)).over, `${name} did not finish`); check(n === (name === "goat" ? 1 : 2), `${name}: ${n} films`); await shot(p, `${name}-result`, 900);
  const score = num(await p.locator(".big-score, .cs-total, .cs-amount").first().textContent({ timeout: 4000 }).catch(() => "-1")); console.log(`${name}: ${asked} questions, ${score}`);
  check(asked === want, `${name} took ${asked} questions, not ${want}`);
  const sent = await p.evaluate(async (id) => (await fetch(`/api/scores/${id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Test", score: 1000 }) })).status, ID); check(sent === 200, `the board refused a score (${sent})`);
  await ctx.close();
}

/** A party: the first phone is always right, the second is right as well but slower, the rest are right now and then. */
async function group() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx);
  const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = []; for (const name of ["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N)) {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click();
    await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); phones.push(ph);
  }
  await tv.goto(`${base}/?nowelcome#/${ID}`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click();
  const pstate = (ph) => ph.evaluate(() => ({ q: document.querySelector(".pk-q")?.textContent, o: [...document.querySelectorAll(".pk-tiles:not(.locked) .pk-tile .t")].map((x) => x.textContent), page: document.querySelector(".gp-page")?.textContent || "" }));
  let asked = 0, last = "", n = 0; const end = Date.now() + 170_000, T = `tv${N}-`, saw = new Set();
  while (Date.now() < end) {
    const t = await state(tv); if (t.over) break; if (await film(tv)) { n++; continue; } check(!t.spill.length, `TV: words do not fit: ${t.spill}`);
    if (t.q && t.q !== last && !t.done) { last = t.q; asked++; }
    if (t.q && !t.done && [1, 4, 7].includes(asked)) await shot(tv, `${T}question${asked}`, 250);
    if (t.butting) await shot(tv, `${T}butt${asked}`, 60 * asked); if (t.final) await shot(tv, T + "final", 700);
    if (t.big && !t.final && asked) await shot(tv, `${T}news${asked}`, 250);
    await Promise.all(phones.map(async (ph, i) => {
      const s = await pstate(ph).catch(() => null); if (!s) return;
      if (s.page) { const k = /Up you go|Baaa|Still at|So close|You win|wins|Get ready/.exec(s.page)?.[0]; if (k) { saw.add(k); await shot(ph, `phone-${k.replace(/\W/g, "").toLowerCase()}`, 60); } }
      else if (s.q && s.o.length) { if (i === 0) await shot(ph, "phone-question"); if (i === 1) await ph.waitForTimeout(500);
        const right = i < 2 || (asked * 7 + i * 5) % 10 < 5; await ph.locator(".pk-tile").nth(index(s.q, s.o, right)).click({ timeout: 600, force: true }).catch(() => {}); }
    }));
    if (asked > 1 && t.big && !t.final) await tv.keyboard.press("Enter");
    await tv.waitForTimeout(30);
  }
  check((await state(tv)).over, "party did not finish"); check(n === 2, `party: ${n} films`); check(asked === 8, `party asked ${asked} questions`); await shot(tv, T + "result", 1500); if (phones[0]) await shot(phones[0], "phone-result", 300);
  check(saw.has("You win") && saw.has("So close") && saw.has("Up you go"), `a phone screen is missing, saw ${[...saw]}`);
  console.log(`party of ${N} (${code}): ${asked} questions, phones saw ${[...saw].join(", ")}`);
}
/** The question on other screen shapes: everything has to stay on the screen, and the longest questions have to fit the sign. */
async function shapes() {
  for (const [w, hh, phone] of [[1280, 720], [1920, 1080], [1366, 1024], [1280, 800], [2560, 1080], [844, 390, true]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: hh }, isMobile: !!phone, hasTouch: !!phone }); await fast(ctx); const p = await ctx.newPage(); watch(p, `${w}x${hh}`);
    await p.goto(`${base}/?nowelcome#/${ID}`); await p.locator(".lobby-start").waitFor(); await p.locator(".lobby-start").click(); for (let i = 0; i < 300 && !await film(p); i++) await p.waitForTimeout(30); await p.locator(".gm-in.ask").waitFor({ timeout: 20_000 }); await p.waitForTimeout(500);
    const off = await p.evaluate(() => [...document.querySelectorAll(".gm-sign, .gm-plank, .gm-goat, .gm-chip")].filter((e) => { const r = e.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map((e) => e.className));
    check(!off.length, `${w}x${hh}: off the screen: ${off}`); await shot(p, `shape-${w}x${hh}`); await ctx.close();
  }
  console.log("shapes checked");
}
const run = { solo: () => solo("solo", (n) => n !== 2 && n !== 4, 12), goat: () => solo("goat", (n) => n % 2 === 1, 20), party: group, shapes };
await Promise.all(Object.entries(run).filter(([k]) => !only || only === k).map(([, f]) => f()));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Get Off My Mountain!: all good");
