// Mine's Bigger: checks the rules, then plays it solo and with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/minesbigger.mjs http://127.0.0.1:8787 [shots-dir] [rules|solo|party|shapes] [phones, 1 to 8; the game takes 6]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 4), errors = [], ID = "mines-bigger", K = 4;
const check = (ok, what) => { if (!ok) errors.push(what); };
const browser = await chromium.launch();
const fast = (ctx, k = K) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => { errors.push(`${who}: ${e.message}`); console.log(who, e.stack); }); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set(), shot = async (p, name) => { if (shots && !taken.has(name)) { taken.add(name); await p.screenshot({ path: `${shots}/${name}.jpg`, type: "jpeg", quality: 88 }).catch(() => {}); } };
/** The stage is one canvas, so the test reads the game itself: the page gets the same file with its handle put on window. */
const open = async (p) => { await p.route("**/js/lib/dropstage.js", async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()).replace("return {\n    ready, drop,", "return window.__S = {\n    ready, drop,") }); }); await p.goto(`${base}/app/?nobrief&nowelcome#/${ID}`); await p.locator(".lobby-start").waitFor(); await p.waitForTimeout(400); };
const state = (p) => p.evaluate(() => ({ over: !!document.querySelector(".cs-page, .cashier, .es, .result"), on: !!window.__S && !!document.querySelector(".mb"), phase: window.__S?.phase, t: window.__S?.towers || [], king: document.querySelector(".mb-sr")?.textContent || "" }));
/** Somebody with a steady hand, for `good` stones; after that they drop anywhere. */
const steady = (p, good) => p.evaluate(async (good) => {
  const { swingAt } = await import("/js/lib/droprules.js"); let n = 0;
  const go = () => { const S = window.__S, b = document.querySelector(".mb-tap"); if (!b || S.phase === "end") return; requestAnimationFrame(go); const me = S.towers.find((t, i) => i === window.__me); if (S.phase !== "swing" || me.st !== "swing" || S.swing.t < .2) return; if (n >= good ? S.swing.t > .5 : Math.abs(me.c + swingAt(S.swing.speed, S.swing.t) - me.x + me.lean * 24) < 12) { n++; b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); } };
  window.__me = 2; go();
}, good);

/** The intro and the winner's film: looked at for a moment, then skipped. True if one was on. */
const film = async (p) => { const b = p.locator(".film:not(.out) .film-skip"); if (!await b.count()) return false; await p.locator(".film:not(.out)").locator("canvas, video").first().waitFor({ timeout: 5000 }).catch(() => {}); await p.waitForTimeout(300); await b.click({ timeout: 3000 }).catch(() => {}); await p.locator(".film:not(.out)").waitFor({ state: "detached", timeout: 5000 }).catch(() => {}); return true; };

async function rules() { // the sums behind every stone, in the page (the game imports from the site's root)
  const ctx = await browser.newContext(), p = await ctx.newPage(); await p.goto(`${base}/app/?nobrief&nowelcome`);
  const bad = await p.evaluate(async () => {
    const { swingSpeed, aimTime, swingAt, HALF, M, AMP, SHAPES, SWING, metres } = await import("/js/lib/droprules.js"), { Weight, stone, weightOn, rest } = await import("/js/lib/weight.js"), { PHARAOH, speak } = await import("/js/data/pharaohlines.js"), out = [], ok = (v, w) => v || out.push(w);
    /** Builds a tower stone by stone the way the stage does, L = [across, width, metres], and says how many are still standing and how crooked the worst one is. */
    const build = (L) => { const w = new Weight(); w.bodies.push(stone(0, 20, 420, 40, true)); let y = 0; for (const [x, wd, m] of L) { const q = Object.assign(stone(x, y - m * M / 2 - 4, HALF * 2 * wd, m * M), { fall: 1 }); w.bodies.push(q); for (let t = 0; t < 150; t++) { w.step(1 / 60); rest(w.bodies); } q.y0 = q.y; y -= m * M; } for (let t = 0; t < 240; t++) { w.step(1 / 60); rest(w.bodies); } const S = w.bodies.slice(1); return { up: S.filter((q, i) => Math.abs(q.y - q.y0) < 24 && Math.abs(q.a) < .6).length, tilt: Math.max(...S.map((q) => Math.abs(q.a))) }; };
    const straight = build(Array.from({ length: 12 }, () => [0, 1, 2])); ok(straight.up === 12 && straight.tilt < .03, `a straight tower falls: ${JSON.stringify(straight)}`);
    ok(build([[0, 1, 2], [40, 1, 2], [80, 1, 2], [120, 1, 2]]).up < 4, "a crooked tower stands"); ok(build([[0, 1, 2], [36, 1, 2], [-10, 1, 2]]).up === 3, "a stone on the other side doesn't hold it"); ok(build([[0, 1, 2], [70, 1, 2]]).up === 1, "a stone hanging over the edge stays");
    const side = (x) => weightOn([stone(0, 20, 420, 40, true), stone(0, -28, 112, 56), stone(x, -84, 112, 56)]).lean; ok(side(0) === 0 && side(30) > 0 && side(-30) < 0 && side(60) > 1, "where the weight sits");
    for (let i = 1; i < 7; i++) { ok(SHAPES[i].length && SWING[i], `side ${i} of the dice`); for (const [n, w, pic, of, m] of SHAPES[i]) { const g = new Image(); g.src = `/brand/pyramid/drop/s-${pic}.webp`; await g.decode().catch(() => out.push(`no picture of a ${n}`)); ok(Math.abs(g.width / of / g.height / (w * 4 / m) - 1) < .08, `the picture of a ${n} is stretched: ${g.width} x ${g.height}`); ok(i === 6 || m < 5, `${n} is too tall for a ${i}`); } }
    ok(metres(12) === "12 m", "metres"); ok(swingSpeed(3, 500) < SWING[3][1] * 1.3, "alone it gets too fast"); ok(swingSpeed(3, 90, 20) > swingSpeed(3, 90), "a party never ends");
    for (let d = 1; d < 7; d++) for (const x of [-60, 0, 33]) { const v = swingSpeed(d, 20), t = aimTime(v, x, .5); ok(Math.abs(swingAt(v, t) - x) < 8 && AMP === 80, `a computer builder can't aim: ${d} ${x}`); }
    for (const l of Object.values(PHARAOH).flat()) for (const n of ["Ann", "You"]) { const s = speak(l, n); if (/[{}]/.test(s) || /\byou (is|has|decides)\b/i.test(s) || /darling, darling/i.test(s) || s.length > 60) out.push(`says "${s}"`); }
    return out;
  }); bad.forEach((b) => errors.push(`rules: ${b}`)); console.log("rules checked"); await ctx.close();
}
/** Watches the TV until the scores page; `good` = how many careful stones the player on this screen drops before getting clumsy. */
async function tvPlay(p, tag, end, good) {
  let s, films = 0, best = 0, on = 0, said = new Set();
  while (Date.now() < end) {
    s = await state(p); if (s.over) break; if (await film(p)) { films++; continue; }
    if (s.on && !on) { on = 1; if (good) await steady(p, good); await p.waitForTimeout(500); await shot(p, `${tag}-start`); }
    best = Math.max(best, ...s.t.map((t) => t.n)); check(s.t.every((t) => t.n <= t.best), `${tag}: a tower taller than its best`); if (s.king) said.add(s.king);
    if (best > 8) await shot(p, `${tag}-low`); if (best > 22) await shot(p, `${tag}-gate`); if (best > 40) await shot(p, `${tag}-high`); if (s.t.some((t) => t.st === "out")) await shot(p, `${tag}-out`); if (s.phase === "end") { await p.waitForTimeout(1000); await shot(p, `${tag}-end`); }
    await p.waitForTimeout(120);
  }
  check(s.over, `${tag} did not finish: ${s.phase} ${JSON.stringify(s.t)}`); await p.waitForTimeout(500); await shot(p, `${tag}-result`); check(films >= 1 && films <= 2, `${tag}: ${films} films`); return { best, said: said.size };
}
async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); const p = await ctx.newPage(); watch(p, "solo");
  await open(p); await shot(p, "solo-lobby"); await p.locator(".lobby-start").click();
  const r = await tvPlay(p, "solo", Date.now() + 170_000, 26); console.log(`solo: tallest ${r.best}, the Pharaoh spoke ${r.said} times`);
  const kept = await p.evaluate((id) => JSON.parse(localStorage.getItem("gamesroom:best:" + id))?.best, ID); check(+kept > 4 && +kept < 999, `the best kept is ${kept}`);
  await ctx.close();
}
async function party() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 3);
  const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name, i) => {
    await tv.waitForTimeout(i * 120); const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c, 3); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); return ph;
  }));
  await open(tv); await tv.locator(".lobby-start").click();
  const end = Date.now() + 200_000; let done = false, drops = 0; const saw = new Set();
  const pads = phones.map(async (ph, i) => { while (!done && Date.now() < end) {
    const s = await ph.evaluate(() => ({ big: document.querySelector(".bp-big, .bp-drop b")?.textContent || "", tap: !!document.querySelector(".bp-drop:not(.gone)"), off: [...document.querySelectorAll(".bp > *")].some((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth + 1); }) })).catch(() => ({}));
    if (s.off) check(false, `phone: something is off the side (${s.big})`);
    const k = /Drop it|Nicely|Perfect|leaning|Missed|Timber|Yours is|wins|Thin slab|Great column|Long block|Cat stone/.exec(s.big)?.[0]; if (k && !saw.has(k)) { saw.add(k); await ph.waitForTimeout(60); await shot(ph, `phone-${k.replace(/\W/g, "").toLowerCase()}`); }
    if (s.tap) { await ph.waitForTimeout(150 + Math.random() * 350); drops++; await ph.locator(".bp-drop").tap({ timeout: 500 }).catch(() => {}); }
    await ph.waitForTimeout(70);
  } });
  const r = await tvPlay(tv, `tv${N}`, end); await tv.waitForTimeout(900); done = true; await Promise.all(pads);
  if (N > 1) check(["Drop it", "Timber", "wins", "Yours is"].every((k) => saw.has(k)), `a phone screen is missing, saw ${[...saw]}`); check(drops > N * 2, `only ${drops} drops from the phones`);
  console.log(`party of ${N} (${code}): tallest ${r.best}, ${drops} drops, phones saw ${[...saw].join(", ")}`); await ctx.close();
}
/** Other screen shapes: the canvas covers all of it, and a tap anywhere drops the stone. */
async function shapes() {
  for (const [w, hh, phone] of [[1280, 720], [1366, 1024], [2560, 1080], [844, 390, true]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: hh }, isMobile: !!phone, hasTouch: !!phone }); await fast(ctx); const p = await ctx.newPage(); watch(p, `${w}x${hh}`);
    await open(p); await p.locator(".lobby-start").click(); for (let i = 0; i < 300 && !await film(p); i++) await p.waitForTimeout(30); await p.waitForFunction(() => window.__S?.phase === "swing" && window.__S.swing.t > 0, null, { timeout: 40_000 }).catch(() => check(false, `${w}x${hh}: never started`));
    const r = await p.evaluate(() => { const c = document.querySelector(".mb-cv").getBoundingClientRect(); return [c.left, c.top, innerWidth - c.right, innerHeight - c.bottom, document.documentElement.scrollWidth - innerWidth].map(Math.round); }); check(r.slice(1).every((v) => Math.abs(v) <= 1), `${w}x${hh}: a gap round the picture: ${r}`);
    await p.mouse.click(w / 2, hh / 2); await p.waitForTimeout(150); const st = await p.evaluate(() => window.__S.towers[2].st); check(st !== "swing", `${w}x${hh}: a tap did nothing`); await shot(p, `shape-${w}x${hh}`); await ctx.close();
  } console.log("shapes checked");
}
await Promise.all(Object.entries({ rules, solo, party, shapes }).filter(([k]) => !only || only === k).map(([, f]) => f()));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Mine's Bigger: all good");
