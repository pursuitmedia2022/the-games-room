// Snakes Alive! (Double Bill until 2026-12-27), the jungle race: checks the rules, then plays it solo and with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/doublebill.mjs http://127.0.0.1:8787 [shots-dir] [rules|solo|party|shapes] [phones, 1 to 8, or one shape: tv, 4x3, wide, sideways]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 4) || 4, SHAPE = process.argv[5], errors = [], ID = "double-bill", K = 5;
const check = (ok, what) => { if (!ok) errors.push(what); };
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); // the board is drawn with WebGL
const fast = (ctx, k = K) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => { errors.push(`${who}: ${e.message}`); console.log(who, e.stack); }); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set();
const shot = async (p, name) => { if (shots && !taken.has(name)) { taken.add(name); await p.screenshot({ path: `${shots}/${name}.png` }).catch((e) => { if (!p.isClosed()) throw e; }); } };

async function rules() {
  const ctx = await browser.newContext(), p = await ctx.newPage(); await p.goto(`${base}/app/?nobrief&nowelcome`);
  const r = await p.evaluate(async () => {
    const { SPOTS, GROUPS, sceneFor, spotAt, relicStones, ahead, after, HOME, OPEN } = await import("/js/games/double-bill.js"), { LADDERS, SNAKES, STONES, RED } = await import("/js/data/lostcity.js"), out = [];
    if (STONES.length !== HOME) out.push("the board isn't 48 stones");
    const sets = Array.from({ length: 16 }, (_, b) => GROUPS.map((g, i) => g[(b >> i) & 1])); let turns = 0, games = 0, long = 0;
    for (const on of sets) {
      for (let n = 1; n < HOME; n++) { const x = spotAt(n, on); if (!x) continue; if (!x.stuck && !(x.to >= 1 && x.to < HOME)) out.push(`${n} leads nowhere`); if (!x.stuck && x.up !== (x.to > n ? true : undefined)) out.push(`${n} has the wrong colour`); }
      for (const k of on) { const x = LADDERS[k] || SNAKES[k]; if (SPOTS[x.from]) out.push(`${k} starts on a stone that does something else`); if (SPOTS[x.to]) out.push(`${k} ends on a stone that does something`); }
      const froms = on.map((k) => (LADDERS[k] || SNAKES[k]).from); if (new Set(froms).size !== froms.length) out.push(`two things start on one stone: ${on}`);
      for (let q = 0; q < 200; q++) { const at = [0, 0, 0, 0], stuck = [0, 0, 0, 0]; let r = 0; race: for (; r < 400; r++) for (let i = 0; i < 4; i++) { if (stuck[i]) { stuck[i] = 0; continue; } for (let g = 0; g < 3; g++) { const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6); at[i] = after(at[i], a + b, r + 1 >= OPEN); if (at[i] === HOME) break race; const x = spotAt(at[i], on); if (x?.stuck) { stuck[i] = 1; break; } if (x) at[i] = x.to; if (a !== b) break; } } games++; turns += r + 1; long = Math.max(long, r + 1); }
    }
    if (SPOTS[43].to !== RED.to || RED.from !== 43) out.push("the red snake is lost");
    { const { STONE, CHAT } = await import("/js/data/junglescenes.js"), { TALK, OWN, YELL } = await import("/js/data/junglelines.js"), { picturesOf } = await import("/js/lib/junglescene.js"), { AVATARS } = await import("/js/data/avatars.js").catch(() => ({})), want = [...new Set([...Object.keys(SPOTS).map((n) => sceneFor(+n, SPOTS[n])), "skull", "mask", "idol"])]; // the cut scenes
      if (want.length !== 15 || want.some((n) => !STONE[n] || !YELL[n]?.length)) out.push(`scenes on the stones: ${want}`); for (const n in CHAT) if (!TALK[n]?.length) out.push(`nobody says anything in ${n}`);
      for (const [kind, all] of [["stone", STONE], ["chat", CHAT]]) for (const n in all) for (const u of picturesOf(n, kind)) if (!/image/.test((await fetch(u)).headers.get("content-type"))) out.push(`no picture ${u} for ${n}`);
      for (const l of [...Object.values(TALK).flat(), ...Object.values(YELL).flat(), ...Object.values(OWN).map((l) => l.slice(0, 2))].flat()) if (l.replace(/^\w+:/, "").length > 42) out.push(`too long for its box: ${l}`); if (AVATARS) for (const k in OWN) if (!AVATARS.some((a) => a.id === k)) out.push(`no character called ${k}`); }
    for (let q = 0; q < 200; q++) { const s = relicStones([5, 9]); if (s.length < 3) out.push(`only ${s.length} stones for relics`); if (s.some((n) => SPOTS[n] || n === 5 || n === 9)) out.push("a relic on a busy stone"); }
    if (ahead([{ at: 3 }, { at: 9 }, { at: 5 }], 0) !== 2 || ahead([{ at: 3 }, { at: 3 }], 0) !== -1) out.push("who is ahead"); if (after(40, 8) !== 48 || after(45, 9) !== 42 || after(45, 9, true) !== 48) out.push("how far a roll goes");
    return { out: [...new Set(out)], rounds: (turns / games).toFixed(1), long };
  }); r.out.forEach((b) => errors.push(`rules: ${b}`)); console.log(`rules checked. Four players take about ${r.rounds} rounds, ${r.long} at the most`); await ctx.close();
}
const state = (p) => p.evaluate(() => ({ scene: document.querySelector(".ji-title")?.textContent || (document.querySelector(".ji-box") ? "talk " + document.querySelector(".ji").dataset.scene : ""), over: !!document.querySelector(".cs-page, .cashier, .es, .result"), film: document.querySelector(".film:not(.getting)")?.getAttribute("aria-label") || "", roll: !!document.querySelector(".jb-roll"), aim: !!document.querySelector(".jb-seat.aim"), say: [...document.querySelectorAll(".jb-say")].map((x) => x.textContent), news: document.querySelector(".jb-news.on")?.textContent || "", homing: !!document.querySelector(".jb.homing"), veil: !!document.querySelector(".jb-veil.on"),
  n: [...document.querySelectorAll(".jb-seat b")].map((b) => +b.textContent), rolled: document.querySelector(".jb-sum")?.textContent || "" }));
async function tvPlay(p, tag, end) {
  let s, rolls = 0, last = 0; const seen = new Set();
  while (Date.now() < end) {
    s = await state(p); if (s.over) break; if (s.film) { seen.add(s.film); await p.waitForTimeout(500); await shot(p, `${tag}-${s.film.toLowerCase().replace(/[^a-z]+/g, "-")}`); await p.keyboard.press("Enter"); await p.waitForTimeout(150); continue; }
    check(s.n.every((n) => n >= 0 && n <= 48), `${tag}: somebody is off the board: ${s.n}`);
    for (const t of s.say) if (!seen.has(t)) { seen.add(t); await shot(p, `${tag}-${t.toLowerCase().replace(/[^a-z]+/g, "-")}`); }
    if (s.scene) { seen.add("scene " + s.scene); await shot(p, `${tag}-scene-${s.scene.toLowerCase().replace(/[^a-z]+/g, "-")}`); }
    if (s.news) { seen.add(s.news); await shot(p, `${tag}-news`); } if (s.homing) await shot(p, `${tag}-home`); if (s.veil) await shot(p, `${tag}-gold`);
    if (s.aim) { await shot(p, `${tag}-aim`); await p.keyboard.press("Enter"); await p.waitForTimeout(80); } else if (s.roll && Date.now() - last > 120) { last = Date.now(); rolls++; if (rolls === 3) await shot(p, `${tag}-roll`); await p.keyboard.press("Enter"); }
    await p.waitForTimeout(40);
  }
  check(s.over, `${tag} did not finish: ${s.n}`); await p.waitForTimeout(700); await shot(p, `${tag}-result`); return { rolls, seen };
}
async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await fast(ctx); const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/app/?nobrief&nowelcome#/${ID}`); await p.locator(".lobby-start").waitFor(); await p.waitForTimeout(400); await shot(p, "solo-lobby"); await p.locator(".lobby-start").click(); await p.locator(".fp .lobby-start").click({ timeout: 3000 }).catch(() => {}); // on your own you play online: start without waiting for anybody (tests/homes.mjs has the rest)
  const r = await tvPlay(p, "solo", Date.now() + 110_000); console.log(`solo: ${r.rolls} rolls, saw ${[...r.seen].join(" / ")}`);
  const sent = await p.evaluate(async (id) => (await fetch(`/api/scores/${id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Test", score: 1000 }) })).status, ID); check(sent === 200, `the board refused a score (${sent})`);
  await ctx.close();
}
async function party() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await fast(ctx, 4);
  const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name, i) => {
    await tv.waitForTimeout(i * 120); const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c, 4); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); return ph;
  }));
  await tv.evaluate((id) => { location.hash = "#/" + id; }, ID); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(700); await tv.locator(".lobby-start").click();
  let on = true, rolls = 0, curses = 0; const pages = new Set();
  const fingers = phones.map(async (ph, i) => { while (on) {
    const s = await ph.evaluate(() => ({ roll: !!document.querySelector(".dp-roll"), who: document.querySelectorAll(".dp-row").length, big: document.querySelector(".dp-big")?.textContent || "", wide: document.documentElement.scrollWidth > innerWidth + 1, tall: (() => { const d = document.querySelector(".dp"); return d && d.scrollHeight > d.clientHeight + 4; })() })).catch(() => null); if (!s) break;
    check(!s.wide && !s.tall, `${i}: the phone page doesn't fit: ${s.big}`); const tag = "phone-" + (s.roll ? "roll" : s.who ? "curse" : s.big.toLowerCase().replace(/[^a-z]+/g, "-").replace(/you-rolled-?/, "rolled") || "wait"); if (!pages.has(tag)) { pages.add(tag); await shot(ph, tag); }
    if (s.roll) { rolls++; await ph.locator(".dp-roll").tap({ timeout: 700, force: true }).catch(() => {}); } else if (s.who) { curses++; await ph.locator(".dp-row").first().tap({ timeout: 700 }).catch(() => {}); } await ph.waitForTimeout(70);
  } });
  const r = await tvPlay(tv, `party${N}`, Date.now() + 170_000); on = false; await Promise.all(fingers); console.log(`party of ${N}: ${rolls} rolls and ${curses} curses from phones, saw ${[...r.seen].join(" / ")}; phones showed ${[...pages].join(", ")}`); check(rolls > 3, "the phones never rolled");
  await ctx.close();
}
async function shapes() {
  for (const [w, hh, tag] of [[1920, 1080, "tv"], [1024, 768, "4x3"], [2560, 1080, "wide"], [844, 390, "sideways"]]) { if (only === "shapes" && SHAPE && SHAPE !== tag) continue;
    const ctx = await browser.newContext({ viewport: { width: w, height: hh }, isMobile: hh < 500 || w < 500, hasTouch: hh < 500 || w < 500 }); await fast(ctx, 3); const p = await ctx.newPage(); watch(p, tag); await p.goto(`${base}/app/?nobrief&nowelcome#/${ID}`); await p.locator(".lobby-start").waitFor(); await p.waitForTimeout(1200); await p.locator(".lobby-start").click(); await p.locator(".fp .lobby-start").click({ timeout: 3000 }).catch(() => {});
    await p.waitForSelector("#jb"); for (let i = 0; i < 40 && !(await p.locator(".jb-roll").count()); i++) { if (await p.locator(".film").count()) await p.keyboard.press("Enter"); await p.waitForTimeout(500); } await p.locator(".jb-roll").waitFor({ timeout: 10_000 }).catch(() => errors.push(`${tag}: no roll button`));
    await p.waitForFunction(() => document.querySelector("video[src*='/board/live']")?.currentTime > 1.5, null, { timeout: 12_000 }).catch(() => errors.push(`${tag}: the film of the moving jungle doesn't run`)); await shot(p, `shape-${tag}`);
    const box = await p.evaluate(() => { const r = (q) => { const b = document.querySelector(q)?.getBoundingClientRect(); return b && [b.left, b.top, b.right, b.bottom]; }; return { roll: r(".jb-roll"), seat: r(".jb-seat"), w: innerWidth, h: innerHeight }; }); for (const k of ["roll", "seat"]) check(box[k] && box[k][0] >= -1 && box[k][1] >= -1 && box[k][2] <= box.w + 1 && box[k][3] <= box.h + 2, `${tag}: ${k} is off the screen: ${JSON.stringify(box[k])}`); await ctx.close();
  } console.log("shapes looked at");
}
const all = { rules, solo, party, shapes };
for (const [k, f] of Object.entries(all)) if (!only || only === k) await f();
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); } console.log("Snakes Alive! is fine");
