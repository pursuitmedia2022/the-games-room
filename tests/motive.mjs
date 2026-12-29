// Motive: plays a solo case and a TV with phones to the end through the real Worker, torches included (run `npm run dev:nologin` first).
// Usage: node tests/motive.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|film] [phones, 1 to 8]   SPEED=4 clock speed, SCALE=2 sharper pictures, WIN=1 the solo player accuses rightly in hour 3
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 4), SPEED = +(process.env.SPEED || 4), errors = [], BUDGET = +(process.env.BUDGET || 170) * 1000;
const check = (ok, what) => { if (!ok) errors.push(what); };
const browser = await chromium.launch({ args: ["--ignore-gpu-blocklist"] });
const fast = (ctx) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, SPEED);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Map(), shot = async (p, name, wait = 0, max = 1) => { const n = (taken.get(name) || 0) + 1; if (!shots || n > max) return; taken.set(name, n); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}${n > 1 ? n : ""}.png` }).catch(() => {}); };
const rnd = (n) => Math.floor(Math.random() * n);
const tvState = (p) => p.evaluate(() => { const q = (s) => document.querySelector(s), v = (s) => !!q(s) && q(s).offsetParent !== null; return { over: !!q(".big-score, .cashier, .cs-side"), go: document.querySelectorAll(".mo-go").length, pick: v(".mo-pick"), acts: [...document.querySelectorAll(".mo-acts button")].map((b) => b.textContent), dark: v(".mo-dark"), meter: v(".mo-meter"), proof: v(".mo-proof"), answer: v(".mo-answer"), weapon: v(".mo-weapon"), spot: v(".mo-spot"), scene: v(".mo-scene"), row: [...document.querySelectorAll(".c3-cap")].map((x) => x.textContent).join(" | ") }; });
/** Picks one of each in a notebook, crossed-off things last. */
const choose = (p, box, sol) => p.evaluate(([box, sol]) => { for (const k of ["s", "w", "r"]) { const all = [...document.querySelectorAll(`${box} .mc-row.${k} button`)], open = all.filter((b) => !b.classList.contains("out")), l = open.length ? open : all; (sol ? all.find((b) => b.dataset.id === sol[k]) : l[Math.floor(Math.random() * l.length)])?.click(); } }, [box, sol]);

/** The intro film comes up after Start, and Skip gets past it. */
const film = async (p, name) => { await p.locator(".film-skip").waitFor({ timeout: 30_000 }); await shot(p, `${name}-film`, 1500); await p.keyboard.press("Escape"); await p.locator(".film").waitFor({ state: "detached", timeout: 8000 }); };
/** The winner's film, if somebody has solved it: have a look, then Skip. */
const winFilm = async (p) => { if (!await p.locator(".film .film-skip").count()) return; await shot(p, "win-film", 900); console.log("the winner's film played"); await p.keyboard.press("Escape"); await p.locator(".film").waitFor({ state: "detached", timeout: 10_000 }); };
/** The film to its very end, with nothing but its own song, and not a second time. */
async function wholeFilm() {
  const p = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); watch(p, "film");
  await p.addInitScript(() => { window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
    P.start = function (at = 0, ...a) { this.rec = { len: this.buffer.duration, on: true }; window.heard.push(this.rec); this.addEventListener("ended", () => { this.rec.on = false; }); return start.call(this, at, ...a); };
    P.stop = function (at = 0, ...a) { const r = this.rec, left = at - this.context.currentTime; if (r) { if (left > 5) setTimeout(() => { r.on = false; }, left * 1000); else r.on = false; } return stop.call(this, at, ...a); }; /* a song is told its own end when it starts */ });
  const on = () => p.evaluate(() => window.heard.filter((x) => x.on && x.len > 10).map((x) => x.len.toFixed(1)).join(", "));
  await p.goto(`${base}/?nobrief&nowelcome#/motive`); await p.locator(".lobby-start").waitFor(); await p.mouse.click(5, 400); await p.waitForTimeout(2000); const lobby = await on(); if (!/47\.6/.test(lobby) || /71\.1/.test(lobby)) errors.push(`film: the start screen before it had "${lobby}"`);
  await p.locator(".lobby-start").click(); await p.locator(".film").waitFor(); await p.waitForTimeout(6000); if (await on() !== "13.2") errors.push(`film: heard "${await on()}" under it`);
  const t = Date.now(); await p.locator(".film").waitFor({ state: "detached", timeout: 70_000 }); if (Date.now() - t < 4000) errors.push("film: over too soon");
  await p.waitForTimeout(1500); if (!/^71\.1/.test(await on())) errors.push(`film: heard "${await on()}" after it`);
  await p.evaluate(() => { location.hash = "#/"; }); await p.waitForTimeout(1500); await p.evaluate(() => { localStorage.removeItem("gr:save:motive"); location.hash = "#/motive"; }); await p.locator(".lobby-start").click(); await p.waitForTimeout(4000); if (await p.locator(".film").count()) errors.push("film: played a second time");
  console.log("film watched to the end");
}

async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +(process.env.SCALE || 1) }); await fast(ctx); const p = await ctx.newPage(); watch(p, "solo"); await p.goto(`${base}/?nobrief&nowelcome#/motive`); await p.locator(".lobby-start").waitFor(); await shot(p, "solo-lobby", 500); await p.locator(".lobby-start").click(); await film(p, "solo");
  const end = Date.now() + BUDGET, seen = new Set(); let hour = "", k = 0;
  while (Date.now() < end) {
    await winFilm(p); const s = await tvState(p); if (s.over) break; const h = s.row.split(" | ")[0]; if (h && !seen.has(h)) seen.add(h);
    const save = await p.evaluate(() => JSON.parse(localStorage.getItem("gr:save:motive") || "null")?.data);
    if (s.pick) { await shot(p, "solo-theory", 200); const acc = await p.locator(".mo-pick h3").textContent(); await choose(p, ".mo-pick", /Who did it/.test(acc) ? (process.env.WIN ? save?.sol : null) : null); await shot(p, "solo-theory-picked", 50); await p.locator(".mo-pick .gold").click({ timeout: 900 }).catch(() => {}); }
    else if (s.go) { await shot(p, "solo-hotel", 500, 2); if (process.env.WIN && save?.hour === 2) await p.locator(".mo-acts .gold").click({ timeout: 900 }).catch(() => {}); else await p.locator(".mo-go").nth(rnd(s.go)).click({ timeout: 900, force: true }).catch(() => {}); }
    else if (s.dark) { const b = p.viewportSize(); await p.mouse.move(b.width * (.5 + .42 * Math.sin(k * .5)), s.meter ? b.height * .57 : b.height * (.55 + .28 * Math.sin(k * .83))); k++; await shot(p, s.meter ? "solo-lamp" : "solo-dark", 700, 2); }
    else if (s.acts.length) { await shot(p, s.acts.some((a) => /Where were/.test(a)) ? "solo-ask" : /Write it/.test(s.acts[0]) ? "solo-fact" : "solo-acts", 200, 2); await p.locator(".mo-acts button").nth(rnd(Math.min(3, s.acts.length))).click({ timeout: 900 }).catch(() => {}); }
    else { if (s.weapon) await shot(p, "solo-strike", 0, 8); if (s.spot) await shot(p, "solo-spot"); if (s.answer) await shot(p, "solo-answer", 300); if (!s.scene && !s.go && !s.over) await shot(p, "solo-open"); }
    await p.waitForTimeout(60);
  }
  const over = (await tvState(p)).over; check(over, `solo did not finish (${[...seen].join(", ")})`); await shot(p, "solo-result", 900); console.log(`solo: ${over ? "finished" : "STUCK"} after ${[...seen].join(", ")}; score ${await p.locator(".big-score").first().textContent({ timeout: 2000 }).catch(() => "?")}`); await ctx.close();
}

async function group() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +(process.env.SCALE || 1) }); await fast(ctx); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Kevin", "Ann", "Bea", "Christopher", "Dev", "Ella", "Finn", "Grace"].slice(0, N).map(async (name, i) => {
    const c = await browser.newContext({ ...devices["iPhone 13"], ...(i === 3 ? { viewport: { width: 844, height: 390 } } : {}) }); await fast(c); const ph = await c.newPage(); watch(ph, name); await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph; }));
  await tv.goto(`${base}/?nobrief&nowelcome#/motive`); await tv.locator(".lobby-start").click(); await tv.locator(".film-skip").waitFor({ timeout: 30_000 }); await phones[0].getByText("Trust nobody").waitFor({ timeout: 8000 }).catch(() => errors.push("phones: no word about the film")); await film(tv, "tv");
  const end = Date.now() + BUDGET, seen = new Set(), did = {}; let k = 0;
  while (Date.now() < end) {
    await winFilm(tv); const s = await tvState(tv); if (s.over) break; seen.add(s.row.split(" | ")[0]);
    if (/Pick a room/i.test(s.row)) await shot(tv, "tv-hotel", 400, 3); if (/Ask your/i.test(s.row)) await shot(tv, "tv-visit", 500, 3); if (s.weapon) await shot(tv, "tv-strike", 0, 6); if (s.proof) await shot(tv, "tv-proof", 200, 2); if (s.dark) await shot(tv, s.meter ? "tv-lamp" : "tv-dark", 500, 2); if (s.spot) await shot(tv, "tv-spot"); if (s.answer) await shot(tv, "tv-answer", 300);
    k++;
    await Promise.all(phones.map(async (ph, i) => {
      const a = await ph.evaluate(() => { const q = (x) => document.querySelector("#pad " + x); return q(".mp-torch.on") ? "torch" : q(".mp-hotel") ? "move" : q(".mp-cast:not(.short)") || q(".mp-scene") ? "ask" : q(".mc button") ? "trio" : q(".mp-ruled") ? "fact" : q(".mp") ? "idle" : ""; }); if (!a) return; did[a] = (did[a] || 0) + 1;
      if (i === 0 || i === 3) await shot(ph, `phone${i ? "-side" : ""}-${a}`, 150);
      if (a === "torch") { const b = await ph.locator(".mp-pad").boundingBox(); if (!b) return; const x = b.x + b.width / 2, y = b.y + b.height / 2; await ph.mouse.move(x, y); await ph.mouse.down(); await ph.mouse.move(x + b.width * .3 * Math.sin(k * .4 + i), y + b.height * .25 * Math.sin(k * .7 + i * 2), { steps: 3 }); await ph.mouse.up(); }
      if (a === "move") { const l = ph.locator(".mp-room:not(.dark)"); await l.nth(rnd(await l.count())).click({ timeout: 500 }).catch(() => {}); }
      if (a === "ask") { const l = ph.locator(".mp-btn"); await l.nth(rnd(await l.count())).click({ timeout: 500 }).catch(() => {}); }
      if (a === "trio") { await choose(ph, "#pad"); await ph.locator("#pad .mp-btn.gold").click({ timeout: 500 }).catch(() => {}); }
    }));
    await tv.waitForTimeout(40);
  }
  const over = (await tvState(tv)).over; check(over, `party did not finish (${[...seen].join(", ")})`); await shot(tv, "tv-result", 900); for (const a of ["move", "ask", "trio", "fact", "torch"]) check(did[a], `no phone ever saw "${a}"`);
  const done = await Promise.all(phones.map((ph) => ph.locator(".big-score, .pc-cashier").first().textContent({ timeout: 8000 }).catch(() => "none"))); check(!done.includes("none"), "a phone has no final score");
  console.log(`party of ${N} (${code}): ${over ? "finished" : "STUCK"} after ${[...seen].join(", ")}; ${JSON.stringify(did)}`);
}
await Promise.all(only === "film" ? [wholeFilm()] : [only !== "party" && solo(), only !== "solo" && group()].filter(Boolean)); await browser.close();
if (errors.length) { console.error("Errors:\n" + [...new Set(errors)].join("\n")); process.exit(1); } console.log("motive: all good");
