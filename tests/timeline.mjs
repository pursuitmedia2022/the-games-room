// Timeline: plays solo runs and a TV with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/timeline.mjs http://127.0.0.1:8787 [shots-dir] [home|lost|quiet|party|shapes|crowd|music|film] [phones, 2 to 8]
import { createRequire } from "node:module";
import { EVENTS, fmtYear } from "../site/js/data/timeline.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); };
const YEAR = new Map(EVENTS.map((e) => [e.e, e.y])), num = (t) => +(t || "").replace(/\D/g, "");
const STOPS = ["2560 BC", "776 BC", "44 BC", "AD 79", "1066", "1215", "1492", "1666", "1789", "1912", "1969", "1989", "today"];
const move = (at, got) => (got === 4 && at === 11 ? 12 : Math.max(0, Math.min(11, at + { 4: 2, 2: 1, 1: 0, 0: -1 }[got])));
/** An order (indexes into items) with exactly `got` in the right place. */
const orderFor = (items, got) => { const t = items.map((_, i) => i).sort((a, b) => YEAR.get(items[a]) - YEAR.get(items[b])), [a, b, c, d] = t; return { 4: t, 2: [b, a, c, d], 1: [a, c, d, b], 0: [b, c, d, a] }[got]; };
const browser = await chromium.launch(), K = 2.5;
const fast = (ctx) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, K);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
/** The homecoming film, if it is on: let it land in the museum, then skip it (this page's timers run fast, so it can't be watched to the end here). */
let homecomings = 0;
const homecoming = async (p, name) => { if (!await p.locator(".film:not(.out) .film-skip").count()) return; homecomings++; await shot(p, `${name}-homecoming`, 6500); await p.keyboard.press("Escape"); await p.waitForTimeout(600); };
/** Press Start, and skip the intro film. */
const begin = async (p) => { await p.locator(".lobby-start").click(); await p.locator(".film-skip").waitFor({ timeout: 30_000 }); await p.keyboard.press("Escape"); }; // by key: seven films at once are too much for a test machine to click through
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
const state = (p) => p.evaluate(() => { const T = (s) => [...document.querySelectorAll(s)], fits = (e) => e.scrollHeight <= e.clientHeight + parseFloat(getComputedStyle(e).fontSize) * .3 && e.scrollWidth <= e.clientWidth + 1;
  const box = document.querySelector(".tl-box")?.getBoundingClientRect(), final = !!document.querySelector(".tl-in.final"), saying = document.querySelector(".tl-in.say");
  return { ask: !!document.querySelector(".tl-in.ask"), items: T(".tl-in.ask .label").map((e) => e.textContent), sorted: T(".tl-list .tl-tile").map((e) => [e.querySelector(".tl-y").textContent, e.querySelector(".label").textContent]), said: !!saying && !final, final, big: document.querySelector(".tl-in .tl-big")?.textContent || "", over: !!document.querySelector(".result"),
    hud: document.querySelector(".grail-l")?.textContent || "", on: T(".tl-st.here em").map((e) => e.textContent), spill: T(".tl-tile .label, .say:not(.final) .tl-big").some((e) => !fits(e)),
    under: box && !final && !document.querySelector(".tl-list") ? T(".tl-ride").filter((e) => { const r = e.querySelector(".tl-chip").getBoundingClientRect(); return r.width && r.left < box.right - 6 && r.right > box.left && r.top < box.bottom - 4 && getComputedStyle(e).opacity > 0 && !e.getAnimations().length; }).length : 0 }; });

/** Solo. gots: how many to get right in each round (repeats the last one); null = let the time run out. want: the stop to finish on. */
async function solo(name, gots, want) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); const p = await ctx.newPage(); watch(p, name);
  await p.goto(`${base}/app/?nobrief&nowelcome#/timeline`); await p.locator(".lobby-start").waitFor(); if (name === "home") await shot(p, "solo-lobby", 400); await begin(p);
  let round = 0, last = "", at = 0, seen = false; const end = Date.now() + 150_000;
  while (Date.now() < end) {
    const s = await state(p); if (s.over) break; check(!s.spill, `${name}: words do not fit: ${s.big} ${s.items.join(" / ")}`); check(!s.under, `${name}: a player is behind the words in round ${round}`);
    if (s.ask && s.items.length === 4 && s.items.join() !== last) {
      last = s.items.join(); round++; seen = false; check(s.on.includes(STOPS[at]), `${name}: round ${round} shows ${s.on}, expected ${STOPS[at]}`); check(s.hud.includes(`${round} of 12`), `${name}: round ${round} says ${s.hud}`);
      const got = gots[Math.min(round, gots.length) - 1]; at = move(at, got || 0);
      if (got !== null) { const o = orderFor(s.items, got); await p.waitForTimeout(200); if (round === 2) await p.locator(".tl-tile").nth(o[0]).click(), await p.keyboard.press("abcd"[o[1]]), await p.keyboard.press(String(o[2] + 1)); else { await p.locator(".tl-tile").nth(o[1]).click(); await p.locator(".tl-tile").nth(o[1]).click(); for (const i of o.slice(0, 3)) await p.locator(".tl-tile").nth(i).click(); }
        await shot(p, `${name}-question${round}`, 200); await p.locator(".tl-lever").click(); }
    } else if (s.sorted.length && !seen) { seen = true; check(s.sorted.every(([y, e], i) => (YEAR.get(e) > 0 && YEAR.get(e) < 1000 ? `AD ${YEAR.get(e)}` : fmtYear(YEAR.get(e))) === y && (!i || YEAR.get(s.sorted[i - 1][1]) < YEAR.get(e))), `${name}: wrong order ${JSON.stringify(s.sorted)}`); await shot(p, `${name}-order${round}`, 500); await p.keyboard.press("Enter"); }
    else if (s.final) { await shot(p, `${name}-final`, 1500); await homecoming(p, name); }
    else if (s.said) { if (round && !s.big.includes("going home")) await shot(p, `${name}-news${round}`, 700); await p.keyboard.press("Enter"); }
    await p.waitForTimeout(40);
  }
  check((await state(p)).over, `${name} did not finish`); check(at !== 12 || homecomings > 0, `${name}: no homecoming film`); await shot(p, `${name}-result`, 900);
  const score = await p.evaluate(() => { const r = [...document.querySelectorAll(".result .scoreboard:not(.hiscores) tr")].find((x) => /Player 1/.test(x.textContent)); return r ? +r.lastElementChild.textContent.replace(/\D/g, "") : -1; }); const due = at === 12 ? 1000 + 100 * (12 - round) : at * 50; check(at === want || round < 12, `${name}: finished at stop ${at}, expected ${want}`); check(score === due, `${name}: score ${score}, expected ${due}`);
  console.log(`${name}: ${round} rounds, ${STOPS[at]}, ${score}`); await ctx.close();
}

/** A party: everybody has a plan of how many to get right each round. */
async function group() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx);
  const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const NAMES = ["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N), phones = await Promise.all(NAMES.map(async (name) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click();
    await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph;
  }));
  await tv.goto(`${base}/app/?nobrief&nowelcome#/timeline`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await begin(tv);
  const T = `tv${N}-`, plan = [[4, 4, 2, 4, 4, 4, 4], [4, 4, 4, 2, 4, 4, 4], [2, 1, 0, 2, 2, 1, 2], [1, 2, 1, 1, 2, 1, 1], [2, 4, 1, 0, 4, 1, 4], [1, 2, 4, 2, 2, 2, 4], [0, 0, 1, 0, 1, 0, 0], [2, null, 2, 1, 2, 2, 4]], at = phones.map(() => 0), saw = new Set(); let round = 0, last = "", settled = true; const end = Date.now() + 200_000;
  while (Date.now() < end) {
    const t = await state(tv); if (t.over) break; check(!t.spill, `TV: words do not fit: ${t.big} ${t.items.join(" / ")}`); check(!t.under, `TV: ${t.under} players behind the words in round ${round}`);
    if (t.ask && t.items.length === 4 && t.items.join() !== last) {
      last = t.items.join(); round++; settled = false; check([...new Set(at)].map((i) => STOPS[i]).sort().join() === t.on.slice().sort().join(), `round ${round}: TV shows ${t.on}, expected ${at.map((i) => STOPS[i])}`);
      await shot(tv, `${T}round${round}`, round === 1 ? 1200 : 250); const got = phones.map((_, i) => plan[i][Math.min(round, 7) - 1]);
      await Promise.all(phones.map(async (ph, i) => {
        await ph.waitForFunction((q) => [...document.querySelectorAll(".tl-pad:not(.sent) .tl-card > span:nth-child(2)")].map((e) => e.textContent).join() === q, last, { timeout: 5000 });
        if (got[i] === null) return; const want = orderFor(t.items, got[i]), cards = ph.locator(".tl-card"); if (!i) await shot(ph, `phone-start${round === 1 ? "" : 2}`, 150);
        if (i % 2) { let now = [0, 1, 2, 3]; for (let k = 0; k < 4; k++) if (now[k] !== want[k]) { const a = now[k], b = want[k]; await cards.nth(a).tap(); await cards.nth(b).tap(); const x = now.indexOf(b); now[k] = b; now[x] = a; } }
        else for (let k = 0; k < 4; k++) { await ph.waitForFunction(() => [...document.querySelectorAll(".tl-card")].every((e) => !e.getAnimations().length)); const from = await cards.nth(want[k]).boundingBox(), top = await ph.locator(".tl-cards").boundingBox(), y0 = from.y + 29, y1 = top.y + k * 67 + 29; if (Math.abs(y0 - y1) < 20) continue; await ph.mouse.move(195, y0); await ph.mouse.down(); await ph.mouse.move(195, (y0 + y1) / 2, { steps: 4 }); if (!i && round === 1 && k < 2) await shot(ph, "phone-drag"); await ph.mouse.move(195, y1, { steps: 4 }); await ph.mouse.up(); await ph.waitForTimeout(120); }
        const L = await ph.locator(".tl-pull").boundingBox(); if (!i && round === 1) await shot(ph, "phone-ordered", 200);
        if (i % 3) await ph.locator(".tl-pull").tap(); else { const x = L.x + L.width / 2; await ph.mouse.move(x, L.y + L.height / 2); await ph.mouse.down(); if (!i) await shot(ph, "phone-button"); await ph.mouse.move(x + 12, L.y + L.height / 2 + 14, { steps: 2 }); await ph.mouse.up(); } // a press that slips a little still counts
      })).catch((e) => errors.push(`round ${round}: ${e.message.split("\n").slice(0, 2).join(" ")}`));
      got.forEach((g, i) => { at[i] = move(at[i], g || 0); });
    }
    if (t.sorted.length && !settled) await shot(tv, `${T}order${round}`, 800);
    if (t.said && round && !settled && t.big.includes("going home")) { settled = true; await shot(tv, `${T}leaving`, 200); }
    if (t.said && round && !settled) { if (round < 3) await shot(tv, `${T}flying${round}`, 250); await tv.waitForTimeout(500); settled = true; await shot(tv, `${T}news${round}`); if (round === 1) for (const i of [0, 2, 6]) if (phones[i]) await shot(phones[i], `phone-res${i}`); }
    if (t.final) { await shot(tv, `${T}final`, 1300); for (const [i, ph] of phones.entries()) { const b = await ph.locator(".tl-page .tl-big").first().textContent({ timeout: 50 }).catch(() => ""); if (b) saw.add(b); if (i < 3) await shot(ph, `phone-end${i}`); } await homecoming(tv, T); }
    else if (t.said && settled) await tv.keyboard.press("Enter");
    await tv.waitForTimeout(30);
  }
  check((await state(tv)).over, "party did not finish"); check(at.includes(12) && round === 7 || N < 2, `party: ${round} rounds, stops ${at}`); await shot(tv, `${T}result`, 1200);
  const want = at.map((s) => (s === 12 ? 1000 + 100 * (12 - round) : s * 50)), done = await Promise.all(phones.map((ph) => ph.locator(".big-score").textContent({ timeout: 8000 }).then(num).catch(() => -1))); check(done.join() === want.join(), `phones finished on ${done}, expected ${want}`);
  console.log(`party of ${N} (${code}): ${round} rounds, ${at.map((s) => STOPS[s]).join(", ")}; phone pages ${[...saw].join(" | ")}`);
}
/** The first question on other screen shapes. */
async function shapes() {
  await Promise.all([[1280, 720], [1280, 800], [1024, 768], [2560, 1080], [1920, 1080], [844, 390], [375, 760]].map(async ([width, height]) => {
    const ctx = await browser.newContext({ viewport: { width, height }, ...(height < 500 ? { hasTouch: true, isMobile: true } : {}) }); await fast(ctx); const p = await ctx.newPage(); watch(p, `${width}x${height}`);
    await p.goto(`${base}/app/?nobrief&nowelcome#/timeline`); await p.locator(".lobby-start").waitFor(); await begin(p); await p.locator("button.tl-tile").first().waitFor({ timeout: 20_000 }); await p.waitForTimeout(300);
    const out = await p.evaluate(() => { const floor = document.querySelector(".tl-world").getBoundingClientRect().top + parseFloat(document.querySelector(".tl-world").style.getPropertyValue("--foot")) * new DOMMatrix(getComputedStyle(document.querySelector(".tl-stage")).transform).a; return [...document.querySelectorAll(".tl-box, .tl-chip, .tl-st u, .tl-st em")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < 4 || r.right > innerWidth - 4 || r.top < 4 || r.bottom > (e.closest(".tl-st") ? innerHeight : e.closest(".tl-ride.line") ? innerHeight : floor)); }).map((e) => e.className + e.textContent).concat(document.documentElement.scrollWidth > innerWidth ? ["sideways scroll"] : []); });
    check(!out.length, `${width}x${height}: off the screen: ${out}`); await shot(p, `shape-${width}x${height}`);
    if (width < 400) { for (const i of [0, 1, 2]) await p.locator("button.tl-tile").nth(i).click(); await shot(p, "tall-picked", 200); await p.locator(".tl-lever").click(); await shot(p, "tall-order", 700); await p.locator(".tl-in.say").waitFor(); await shot(p, "tall-news", 900); }
    await ctx.close();
  })); console.log("shapes looked at");
}
/** Every way 8 players can spread out: nobody in the scene may cover another, the question or the band, and nobody on the line may cover another. */
async function crowd() {
  const p = await browser.newPage(); await p.goto(`${base}/app/?nobrief&nowelcome`);
  const bad = await p.evaluate(async () => { const { spots } = await import("/js/lib/tunnel.js"), out = []; let small = 9, line = 9; const seed = (n) => () => ((n = (n * 16807) % 2147483647) / 2147483647), r = seed(7);
    const G = { L: 256, R: 1344, foot: 750, y: 828, w: 1600, tall: false };
    for (let t = 0; t < 4000; t++) { const n = 1 + Math.floor(r() * 8), lo = Math.floor(r() * 12), wide = 1 + Math.floor(r() * 12), at = Array.from({ length: n }, () => Math.min(11, lo + Math.floor(r() * wide))), scene = r() < .7 ? Math.max(...at) : at[0];
      const S = spots(at, scene, G); for (const s of S) if (s.line) line = Math.min(line, s.k); else small = Math.min(small, s.k);
      const R = S.map((s) => ({ line: !!s.line, l: s.x - 54 * s.k, r: s.x + 54 * s.k, t: s.y - 110 * s.k, b: s.y + 54 * s.k, y: s.y, h: 108 * s.k }));
      R.forEach((a, i) => { if (a.l < 64 || a.r > 1536 || a.b > (a.line ? 780 : 715) || (!a.line && a.t < 330)) out.push(`${at} (${scene}) player ${i} out of bounds ${[a.l, a.t, a.r, a.b].map(Math.round)}`); R.slice(i + 1).forEach((b) => { if (a.line === b.line && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 4 && Math.abs(a.y - b.y) < a.h * .95) out.push(`${at} (${scene}): two players overlap`); }); }); }
    return { n: out.length, some: out.slice(0, 6), small, line }; });
  check(!bad.n, `crowd: ${bad.n} bad: ${bad.some.join("; ")}`); console.log(`crowd: smallest player ${bad.small.toFixed(2)} in a scene, ${bad.line.toFixed(2)} on the line`); await p.close();
}
/** The start screen sings the theme song; the film sings its own song with nothing else under it; the tune loops under the game;
 *  the second time round there is no film. full = watch the film to its end instead of skipping it. */
async function music(full) {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }), p = await b.newPage(); watch(p, "music");
  await p.addInitScript(() => { window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
    P.start = function (at = 0, ...a) { this.rec = { len: this.buffer.duration, loop: this.loop, on: true }; window.heard.push(this.rec); this.addEventListener("ended", () => { this.rec.on = false; }); return start.call(this, at, ...a); };
    P.stop = function (at = 0, ...a) { const r = this.rec, left = at - this.context.currentTime; if (r) { if (left > 5) setTimeout(() => { r.on = false; }, left * 1000); else r.on = false; } return stop.call(this, at, ...a); }; /* a song is told its own end when it starts */ });
  const on = () => p.evaluate(() => window.heard.filter((x) => x.on && x.len > 10).map((x) => `${x.len.toFixed(1)}${x.loop ? " loop" : ""}`).join(", "));
  const is = async (want, when) => { let got; for (let i = 0; i < 60; i++) { got = await on(); if (got === want) return; await p.waitForTimeout(200); } errors.push(`music: ${when} should be "${want}", was "${got}"`); };
  await p.goto(`${base}/app/?nobrief&nowelcome#/timeline`); await p.locator(".lobby-start").waitFor(); await p.mouse.click(5, 400); await p.waitForTimeout(2500);
  const lobby = async (want, when) => { const got = (await on()).split(", ").filter((x) => x !== "34.3 loop").join(", "); check(got.replace(" loop", "") === want, `music: ${when} should have "${want}", had "${got}"`); }; // the lounge loop is there but silent
  await lobby("53.7", "the start screen before the film"); await p.locator(".lobby-start").click(); await is("14.0", "the film"); check(await p.locator(".film").count() === 1, "music: the film should be on");
  if (full) { const t = Date.now(); await p.locator(".film").waitFor({ state: "detached", timeout: 60_000 }); check(Date.now() - t > 10_000, "film: over too soon"); } else await p.locator(".film-skip").click();
  await is("48.2 loop", "the game"); await p.locator(".tl-in.ask").waitFor({ timeout: 20000 }); await is("48.2 loop", "the first question");
  await p.evaluate(() => { location.hash = "#/"; }); await p.waitForTimeout(2500); check(!/48\.2|53\.7|14\.0/.test(await on()), "music: leaving should stop the tune");
  if (!full) { await p.evaluate(() => { location.hash = "#/timeline"; }); await p.locator(".lobby-start").waitFor(); await p.waitForTimeout(2500); await lobby("53.7", "the start screen the second time"); await p.locator(".lobby-start").click(); await p.locator(".tl-in").first().waitFor({ timeout: 15_000 }); check(await p.locator(".film").count() === 0, "film: played a second time"); }
  await b.close(); console.log(full ? "film watched to the end" : "music checked");
}

const run = (n) => !only || only === n;
await Promise.all([run("home") && solo("home", [4, 2, 4, 0, 1, 4], 12), run("lost") && solo("lost", [2, 0, 2, 4, 1, 4, 0, 2, 1, 2, 2, 1], 7), run("quiet") && solo("quiet", [null], 0), run("party") && group(), run("shapes") && shapes(), run("crowd") && crowd(), run("music") && music(), run("film") && music(true)].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Timeline: all good");
