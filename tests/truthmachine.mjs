// Lie Detector, The Truth Machine: plays a solo run and a TV with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/truthmachine.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|music] [phones, 2 to 8]
import { createRequire } from "node:module";
import { STATEMENTS } from "../site/js/data/truefalse.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 4), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); };
const TRUE = new Map(Object.values(STATEMENTS).flat().map((s) => [s.s, s.t])), num = (t) => +(t || "").replace(/\D/g, "");
const browser = await chromium.launch(), K = 2.5;
const fast = (ctx) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, K);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
const state = (p) => p.evaluate(() => ({ q: document.querySelector(".tm-in .question")?.textContent, live: !!document.querySelector(".tm-btns .tm-btn:not(:disabled)"), big: document.querySelector(".tm-big")?.textContent || "", said: !!document.querySelector(".tm-in.say"),
  gunged: document.querySelectorAll(".tm-tub.gunged").length, final: !!document.querySelector(".tm-in.final"), over: !!document.querySelector(".result"), tags: [...document.querySelectorAll(".tm-tag")].map((x) => x.textContent), needle: document.querySelector(".tm-needle")?.className || "",
  spill: [...document.querySelectorAll(".tm-in, .tm-in .question")].some((e) => e.scrollHeight > e.clientHeight + 9) }));

// the winner's film, at the end: seen once, then skipped
const won = new Set(), winFilm = async (p, name) => { const f = p.locator('.film[aria-label^="The winner"]'); if (won.has(name) || !await f.count()) return; won.add(name); await shot(p, `${name}-winfilm`, 1500); await p.locator(".film-skip").click({ timeout: 2000 }).catch(() => {}); };

/** Solo: gets tests 2, 4 and 6 wrong, so the tank fills up on the sixth. */
async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/?nobrief&nowelcome#/lie-detector`); await p.locator(".lobby-start").waitFor(); await shot(p, "solo-lobby", 400); await p.locator(".lobby-start").click();
  await p.locator(".film").waitFor({ timeout: 15_000 }); await shot(p, "solo-film", 1500); await p.locator(".film-skip").click({ timeout: 3000 }); await p.locator(".film").waitFor({ state: "detached", timeout: 5000 }).catch(() => check(false, "Skip left the video on the screen"));
  let last = "", asked = 0; const end = Date.now() + 90_000;
  while (Date.now() < end) {
    await winFilm(p, "solo"); const s = await state(p); if (s.over) break; check(!s.spill, `solo: words do not fit: ${s.big || s.q}`);
    if (s.live && s.q !== last) { last = s.q; asked++; if (asked === 3) await shot(p, "solo-question", 250); check(TRUE.has(s.q), `unknown claim: ${s.q}`); const v = TRUE.get(s.q) === (asked % 2 === 1); await p.locator(`.tm-btn.${v ? "truth" : "lie"}`).click({ timeout: 2500 }).catch(() => {}); }
    else if (s.said) { check(/truth|lie/.test(s.needle), "the needle never settled"); if (asked === 4) await shot(p, "solo-wrong", 700); if (s.gunged) await shot(p, "solo-gunged", 700); if (asked < 6 || s.gunged) await p.keyboard.press("Enter"); }
    await p.waitForTimeout(40);
  }
  check((await state(p)).over, "solo did not finish"); check(taken.has("solo-gunged") || !shots, "the tank never tipped over"); await shot(p, "solo-result", 900); check(asked === 6, `solo asked ${asked} claims, not 6`);
  const score = num(await p.locator(".big-score").first().textContent().catch(() => "")); check(score > 0 && score <= 150, `solo scored ${score}`); console.log(`solo: ${asked} tests, ${score}`); await ctx.close();
}

/** A party: the first phone is always right; the others get every second, third... claim wrong; the last never answers. */
async function group() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx);
  const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click();
    await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph;
  }));
  await tv.goto(`${base}/?nobrief&nowelcome#/lie-detector`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click();
  await tv.locator(".film").waitFor({ timeout: 15_000 }); await shot(tv, `tv${N}-film`, 2000); await shot(phones[0], "phone-film"); check(/gunge/.test(await phones[0].locator("body").innerText()), "the phones do not say to watch the TV"); await tv.locator(".film-skip").click({ timeout: 3000 });
  let asked = 0, last = "", most = 0; const T = `tv${N}-`, saw = new Set(), end = Date.now() + 240_000;
  while (Date.now() < end) {
    await winFilm(tv, `tv${N}`); const t = await state(tv); if (t.over) break; check(!t.spill, `TV: words do not fit: ${t.big || t.q}`); most = Math.max(most, t.gunged);
    if (t.q && t.q !== last) { last = t.q; asked++; }
    if (asked === 3 && t.q) await shot(tv, T + "question", 250); if (t.gunged && t.said) await shot(tv, T + "gunged", 600); if (t.final) await shot(tv, T + "final", 700);
    await Promise.all(phones.map(async (ph, i) => {
      const s = await ph.evaluate(() => ({ q: document.querySelector(".tlab-ask .pk-q")?.textContent, open: !!document.querySelector(".tlab-btns:not(.locked)"), page: document.querySelector(".tlab-page .tlab-big")?.textContent || "" })).catch(() => null); if (!s) return;
      if (s.page) { const k = s.page.startsWith("+") ? "right" : s.page.replace(/\W/g, "").toLowerCase(); saw.add(k); if (k !== "getready") await shot(ph, `phone-${k}`, k === "gunged" ? 800 : 500); }
      if (s.q && s.open && i !== N - 1) { if (asked === 3 && i === 1) await shot(ph, "phone-question"); const right = i === 0 || asked % (i + 1) !== 0; await ph.locator(`.tm-btn.${TRUE.get(s.q) === right ? "truth" : "lie"}`).click({ timeout: 900 }).catch(() => {}); }
    }));
    if (asked > 6 && t.said && !t.final && !t.gunged) await tv.keyboard.press("Enter");
    await tv.waitForTimeout(30);
  }
  check((await state(tv)).over, "party did not finish"); check(asked === 12, `party asked ${asked} claims`); await shot(tv, T + "result", 1200);
  const done = await Promise.all(phones.map((ph) => ph.locator(".big-score").textContent({ timeout: 8000 }).then(num).catch(() => -1))); check(!done.includes(-1), "a phone has no final score");
  check(done[N - 1] === 0, `the player who never answered scored ${done[N - 1]}`); check(done[0] === Math.max(...done) && done[0] > 0, `the player who was always right did not win: ${done}`); check(most > 0, "nobody was gunged");
  for (const k of ["right", "wrong", "tooslow", "gunged"]) check(saw.has(k), `no phone showed "${k}"`); console.log(`party of ${N} (${code}): ${asked} tests, scores ${done.join(", ")}`);
}
/** The song plays once on the start screen, the background tune loops under the game, neither overlaps the other, and leaving stops both. */
async function music() {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }), p = await b.newPage(); watch(p, "music");
  await p.addInitScript(() => { window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
    P.start = function (at = 0, ...a) { this.rec = { len: this.buffer.duration, loop: this.loop, on: true }; window.heard.push(this.rec); this.addEventListener("ended", () => { this.rec.on = false; }); return start.call(this, at, ...a); };
    P.stop = function (...a) { if (this.rec) this.rec.on = false; return stop.apply(this, a); }; });
  const on = () => p.evaluate(() => window.heard.filter((x) => x.on && x.len > 10).map((x) => `${x.len.toFixed(1)}${x.loop ? " loop" : ""}`).join(", "));
  const is = async (want, when) => { let got; for (let i = 0; i < 60; i++) { got = await on(); if (got === want) return; await p.waitForTimeout(200); } errors.push(`music: ${when} should be "${want}", was "${got}"`); };
  await p.goto(`${base}/?nobrief&nowelcome#/lie-detector`); await p.locator(".lobby-start").waitFor(); await p.mouse.click(5, 400); await p.waitForTimeout(2500);
  const lobby = (await on()).split(", ").filter((x) => x !== "34.3 loop").join(", "); check(/^64\.6( loop)?$/.test(lobby), `music: the start screen should have the background tune, was "${lobby}"`); // the lounge loop is there but silent
  await p.locator(".lobby-start").click(); await p.locator(".film").waitFor({ timeout: 15000 }); await is("12.4", "the video"); await p.waitForTimeout(4000); await is("12.4", "the video, a little later");
  await p.locator(".film").waitFor({ state: "detached", timeout: 60000 }); await is("64.6 loop", "the game"); // it ends by itself await p.locator(".tm-in.ask").waitFor({ timeout: 20000 }); await is("64.6 loop", "the first question");
  await p.evaluate(() => { location.hash = "#/"; }); await p.waitForTimeout(2500); check(!/64\.6|12\.4/.test(await on()), "music: leaving should stop the tune");
  await b.close(); console.log("music checked");
}
await Promise.all([(!only || only === "solo") && solo(), (!only || only === "party") && group(), (!only || only === "music") && music()].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("The Truth Machine: all good");
