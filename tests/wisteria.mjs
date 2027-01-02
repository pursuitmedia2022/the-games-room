// Behind the Wisteria: solves every kind of puzzle over and over, then plays the game to the end at the TV and with phones, through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/wisteria.mjs http://127.0.0.1:8787 [shots-dir|-] [puzzles,solo,party,small] [phones, 1 to 8]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3] === "-" ? "" : process.argv[3], only = process.argv[4], N = +(process.argv[5] || 3), errors = [], ID = "behind-the-wisteria";
const check = (ok, what) => { if (!ok) errors.push(what); };
const browser = await chromium.launch();
const fast = (ctx, k) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
  const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (this.tagName === "VIDEO") this.playbackRate = Math.min(8, k); return pl.call(this); };
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => { errors.push(`${who}: ${e.message}`); console.log(who, e.stack); }); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); p.on("response", (r) => r.status() === 404 && !r.url().includes("/api/") && errors.push(`${who}: missing ${r.url()}`)); };
const taken = new Set(), shot = async (p, name) => { if (shots && !taken.has(name)) { taken.add(name); await p.screenshot({ path: `${shots}/${name}.jpg`, type: "jpeg", quality: 86 }).catch(() => {}); } };
const over = (p) => p.evaluate(() => !!document.querySelector(".cs-page, .cashier, .es, .result"));
/** Solves the puzzle on this page the way a person would, from the puzzle's own data. window.__solve(box, kind, d, wrong). */
const SOLVER = () => {
  const zz = (ms) => new Promise((r) => setTimeout(r, ms)), click = (e) => e.click();
  window.__solve = async (box, kind, d) => {
    const q = (s) => [...box.querySelectorAll(s)], until = async (f, n = 400) => { while (!f() && n--) await zz(30); return f(); };
    if (kind === "cogs") click(q(".wz-row")[d.a]);
    if (kind === "bee") { await until(() => /Which hive/.test(box.textContent)); const X = (e) => +e.style.transform.match(/-?[\d.]+/)[0], l = q(".wz-hive"), at = l.map(X); let pos = Array.from({ length: d.n }, (_, i) => i).indexOf(d.a); click(l.find((e) => Math.abs(X(e) - ((pos + .5) * 100 / d.n - 9)) < .1)); }
    if (kind === "tray") { await until(() => q(".wz-pick").length); click(q(".wz-pick")[d.ask.indexOf(d.a)]); }
    if (kind === "books") for (const t of d.l) { click(q(".wz-book").find((b) => b.getAttribute("aria-label") === t)); await zz(20); }
    if (kind === "stars") { const go = (s, left, path) => { if (!left.length) return path; for (const k of left) { const [a, b] = d.lines[k]; if (a === s || b === s) { const r = go(a === s ? b : a, left.filter((x) => x !== k), [...path, a === s ? b : a]); if (r) return r; } } return null; }; for (const i of go(d.hint, d.lines.map((_, i) => i), [d.hint])) { click(q(".wz-star")[i]); await zz(10); } }
    if (kind === "clock") { const b = q(".wz-turn"); for (let i = 12; i !== d.H; i = i % 12 + 1) click(b[1]); for (let i = 0; i !== d.M; i = (i + 5) % 60) click(b[3]); click(q(".wz-go")[0]); }
    if (kind === "riddle") click(q(".wz-pick")[d.opts.indexOf(d.a)]);
    if (kind === "panes") { d.on.forEach((i) => click(q(".wz-pane")[i])); click(q(".wz-go")[0]); }
    if (kind === "maze") { const n = d.n, open = (x, y, a, b) => x + a >= 0 && y + b >= 0 && x + a < n && y + b < n && !(a ? d.w[y][Math.min(x, x + a)][0] : d.w[Math.min(y, y + b)][x][1]), D = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }, m = (n - 1) / 2;
      const walk = (x, y, a, b) => { let k = 0; do { x += a; y += b; if (x === m && y === m) break; } while (open(x, y, a, b) && !(a ? open(x, y, 0, 1) || open(x, y, 0, -1) : open(x, y, 1, 0) || open(x, y, -1, 0)) && ++k < n); return [x, y]; };
      const seen = new Set(["0," + (n - 1)]), Q = [[0, n - 1, []]]; let path; while (Q.length) { const [x, y, p] = Q.shift(); if (x === m && y === m) { path = p; break; } for (const k in D) if (open(x, y, ...D[k])) { const [X, Y] = walk(x, y, ...D[k]); if (!seen.has(X + "," + Y)) { seen.add(X + "," + Y); Q.push([X, Y, [...p, k]]); } } }
      for (const k of path) { window.dispatchEvent(new KeyboardEvent("keydown", { key: k, cancelable: true })); await zz(10); } }
    if (kind === "feathers") { const k = d.l.map(String), i = k.findIndex((x, j) => k.indexOf(x) !== j); click(q(".wz-feather")[k.indexOf(k[i])]); click(q(".wz-feather")[i]); }
    if (kind === "window") { const s = [...d.s]; for (let i = 0; i < 9; i++) if (s[i] !== i) { const j = s.indexOf(i); click(q(".wz-tile")[i]); click(q(".wz-tile")[j]); [s[i], s[j]] = [s[j], s[i]]; } }
    if (kind === "lanterns") { const n = d.dots.length, go = (c) => { const i = c.length; if (i === n) return c; for (const k of [0, 1, 2]) if (!d.lines.some(([a, b]) => (a === i && c[b] === k) || (b === i && c[a] === k))) { const r = go([...c, k]); if (r) return r; } return null; }; const c = go([]); q(".wz-lamp").forEach((b, i) => { for (let k = 0; k < c[i]; k++) if (!box.querySelector(".won")) click(b); }); }
    if (kind === "moths") for (const m of new Set(d.l)) { d.l.forEach((x, i) => x === m && click(q(".wz-moth")[i])); await zz(20); }
    if (kind === "tune") for (let n = d.from; n <= d.t.length; n++) { await until(() => /Your turn/.test(box.querySelector(".wz-note").textContent)); for (let i = 0; i < n; i++) { click(q(".wz-stone")[d.t[i]]); await zz(10); } }
    if (kind === "path") { await until(() => /Cross from/.test(box.textContent)); for (const [x, y] of d.l) { click(q(".wz-pad")[y * 5 + x]); await zz(10); } }
    if (kind === "liars") click(q(".wz-liar")[d.a]);
    if (kind === "horses") for (let r = 0; r < 2; r++) { await until(() => q(".wz-horse:not(:disabled)").length > 3 && /changed/.test(box.textContent)); click(q(".wz-horse")[d.turns[r].i]); await zz(60); }
  };
};
async function puzzles() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await fast(ctx, 10); await ctx.addInitScript(SOLVER); const p = await ctx.newPage(); watch(p, "puzzles"); await p.goto(`${base}/app/?nobrief&nowelcome`); await p.waitForTimeout(700);
  const bad = await p.evaluate(async () => {
    const W = await import("/js/lib/wistpuzzles.js"), out = [], g = document.createElement("div"); g.style.cssText = "position:fixed;inset:0;z-index:99999;overflow:hidden;background:#4a3a78"; document.body.append(g);
    const one = async (k, easy) => { const d = JSON.parse(JSON.stringify(W.make(k, easy))), host = document.createElement("div"); host.style.cssText = "position:absolute;inset:0"; g.append(host); const r = new Promise((res) => { W.mount(host, k, d, { done: res }); setTimeout(() => res("never finished"), 60000); }); await window.__solve(host, k, d); const v = await r; if (v !== true) out.push(`${k}${easy ? " (easy)" : ""}: ${v} ${host.querySelector(".wz-note")?.textContent} ${JSON.stringify(d).slice(0, 200)}`); host.remove(); };
    for (const k of W.KINDS) for (let i = 0; i < 6; i++) await one(k, i % 2 === 1); return out;
  }); bad.forEach((b) => errors.push(b)); console.log("puzzles solved"); await ctx.close();
}
const LOOK = (p) => p.evaluate(() => ({ letter: !!document.querySelector(".bw-letter"), pick: !!document.querySelector(".bw-mark:not(:disabled), .bw-sheet button:not(:disabled)"), puzzle: document.querySelector(".bw-play .wz-sq:not(.seen)")?.className.replace("wz-sq wz-", "") || "", door: !!document.querySelector("button.bw-opt:not(:disabled)"), places: !!document.querySelector(".bw-places"), ghost: !!document.querySelector(".bw-ghost"), land: !!document.querySelector(".bw-land.wink"), btn: !!document.querySelector(".bw .bw-btn") }));
/** Follows the TV to the scores. Alone, picks places with the arrows and plays every puzzle through its own data (the real thing is mounted, with make() caught on the way). */
async function tv(p, tag, end, solo) {
  let n = 0; while (Date.now() < end && !(await over(p))) {
    const s = await LOOK(p).catch(() => ({})); if (s.letter) await shot(p, `${tag}-letter`); if (s.places) await shot(p, `${tag}-places`); if (s.ghost) await shot(p, `${tag}-ghost`); if (s.land) await shot(p, `${tag}-land`);
    if (s.pick) await shot(p, `${tag}-map`); if (s.door) await shot(p, `${tag}-door`); if (s.puzzle) { await p.waitForTimeout(250); await shot(p, `${tag}-p-${s.puzzle.split(" ")[0]}`); }
    if (solo) {
      if (s.letter || s.land) await p.keyboard.press("Enter");
      else if (s.pick) { n++; const on = await p.evaluate(() => !!document.activeElement?.closest(".bw")); check(on, `${tag}: nothing to press on the map`); if (!on) break; await p.keyboard.press("Enter"); await p.waitForTimeout(60); }
      else if (s.puzzle) { await p.evaluate(async () => { const sq = document.querySelector(".bw-play .wz-sq"), box = sq.closest(".bw-host"); sq.classList.add("seen"); await window.__solve(box, sq.classList[1].slice(3), window.__d); }).catch((e) => errors.push(`${tag}: ${e.message}`)); }
      else if (s.door) { await p.evaluate(async () => { const { DOOR } = await import("/js/data/wisteria.js"), l = [...document.querySelectorAll("button.bw-opt")], r = DOOR.find(([q]) => document.querySelector(".bw-riddle p").textContent.includes(q))[1][0]; l.find((b) => b.textContent === r).click(); }); }
    }
    await p.waitForTimeout(50);
  }
  check(await over(p), `${tag} did not finish`); await p.waitForTimeout(1200); await shot(p, `${tag}-result`); return n;
}

async function solo(tag = "solo", dev = { viewport: { width: 1600, height: 900 } }) {
  const ctx = await browser.newContext(dev); await fast(ctx, 6); await ctx.addInitScript(SOLVER); await ctx.addInitScript(() => { window.__d = {}; }); const p = await ctx.newPage(); watch(p, tag); if (process.env.LAND) await p.route("**/js/data/wisteria.js*", async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace("film: !i }))", "film: !i })).filter((l) => l.id === " + process.env.LAND + ")") }); });
  await p.goto(`${base}/app/?nobrief&nowelcome#/${ID}`); await p.locator(".lobby-start").waitFor(); await p.waitForTimeout(300); await shot(p, `${tag}-lobby`); await p.locator(".lobby-start").click(); console.log(tag, "rounds", await tv(p, tag, Date.now() + 110_000, true)); await ctx.close();
}
async function phone(p, tag, end) {
  while (Date.now() < end && !p.isClosed()) {
    const s = await p.evaluate(() => { const q = (x) => document.querySelector(x); return { map: !!q(".wisp .bw-place:not(:disabled)") && !q(".wisp .sel"), sq: q(".wisp-play .wz-sq:not(.seen)")?.classList[1] || "", door: !!q(".wisp button.bw-opt"), petal: !!q(".wisp-petal"), end: !!q(".wisp-end"), skip: !!q(".wisp .bw-btn"), wide: document.documentElement.scrollWidth > innerWidth + 1, body: q("#pad")?.textContent.slice(0, 40) }; }).catch(() => null); if (!s) break;
    if (s.wide) errors.push(`${tag}: wider than the phone: ${s.body}`);
    if (s.skip) { await shot(p, "ph-skip"); await p.locator(".wisp .bw-btn").click({ timeout: 800 }).catch(() => {}); }
    if (s.petal) await shot(p, "ph-petal"); if (s.end) { await shot(p, `ph-end-${tag}`); }
    if (s.map) { await shot(p, "ph-map"); const l = p.locator(".wisp .bw-place:not(:disabled)"), k = await l.count(); await l.nth(Math.floor(Math.random() * k)).click({ timeout: 800 }).catch(() => {}); }
    if (s.sq) { await p.waitForTimeout(250).catch(() => {}); await shot(p, `ph-${s.sq}`); await p.evaluate(async () => { const sq = document.querySelector(".wisp-play .wz-sq"); sq.classList.add("seen"); if (Math.random() < .85) await window.__solve(sq.closest(".bw-host"), sq.classList[1].slice(3), window.__d); }).catch(() => {}); }
    if (s.door) { await shot(p, "ph-door"); await p.evaluate(async () => { const { DOOR } = await import("/js/data/wisteria.js"), r = DOOR.find(([q]) => document.querySelector(".bw-riddle p").textContent.includes(q))[1][0]; [...document.querySelectorAll("button.bw-opt")].find((b) => b.textContent === r)?.click(); }).catch(() => {}); }
    await p.waitForTimeout(80).catch(() => {});
  }
}
async function partyGame() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 6); const p = await ctx.newPage(); watch(p, "tv"); await p.goto(`${base}/app/?nobrief&nowelcome`);
  const code = await (await p.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const ps = await Promise.all(["Ruby", "Max", "Maximilian Longname", "Sam", "Jo", "Theodore", "Lou", "Kit"].slice(0, N).map(async (name, i) => {
    await p.waitForTimeout(i * 500); const c = await browser.newContext(i === 1 ? { ...devices["iPhone 13 landscape"] } : { ...devices[i % 2 ? "iPhone 13" : "iPhone SE"] }); await fast(c, 6); await c.addInitScript(SOLVER); await c.addInitScript(() => { window.__d = {}; }); const q = await c.newPage(); watch(q, name);
    await q.goto(`${base}/play?code=${code}`); await q.locator(".name-input").fill(name); await q.getByRole("button", { name: "Join" }).click(); await q.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); return q;
  }));
  await p.evaluate((id) => { location.hash = "#/" + id; }, ID); await p.locator(".lobby-start").waitFor(); await p.waitForTimeout(600); await p.locator(".lobby-start").click(); const end = Date.now() + 170_000, all = ps.map((q, i) => phone(q, "p" + i, end)); await tv(p, "tv", end, false);
  await Promise.all(ps.map((q, i) => shot(q, `ph-last-${i}`))); await Promise.all(ps.map((q) => q.context().close())); await Promise.all(all); await ctx.close();
}
const run = { puzzles, solo, party: partyGame, small: () => solo("small", { ...devices["iPhone 13 landscape"] }) };
for (const k of (only && only !== "-" ? only.split(",") : Object.keys(run))) await run[k]();
await browser.close(); [...new Set(errors)].slice(0, 30).forEach((e) => console.log("✕", e)); console.log(errors.length ? `${errors.length} problems` : "All good."); process.exit(errors.length ? 1 : 0);
