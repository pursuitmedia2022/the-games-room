// Mischief in Colour: checks the rules, then plays it alone and with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/mischief.mjs http://127.0.0.1:8787 [shots-dir or -] [rules|solo|party|shapes] [phones, 1 to 8, or a window: garden, peacock, lamp, seasons]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3] === "-" ? "" : process.argv[3], only = process.argv[4], N = +(process.argv[5] || 4) || 4, WIN = /^[a-z]+$/.test(process.argv[5] || "") ? process.argv[5] : process.argv[6] || "garden", errors = [], ID = "mischief";
const check = (ok, what) => { if (!ok && !errors.includes(what)) errors.push(what); }, browser = await chromium.launch();
const fast = (ctx, k = 5) => ctx.addInitScript((k) => { const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval; performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a); }, k);
const watch = (p, who) => { p.on("pageerror", (e) => { check(false, `${who}: ${e.message}`); console.log(who, e.stack); }); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && check(false, `${who}: ${m.text()}`)); };
const taken = new Set(), shot = async (p, name) => { if (shots && !taken.has(name)) { taken.add(name); await p.screenshot({ path: `${shots}/${name}.png` }).catch((e) => { if (!p.isClosed()) throw e; }); } };

async function rules() {
  const ctx = await browser.newContext(), p = await ctx.newPage(); await p.goto(`${base}/app/?nobrief&nowelcome`);
  const r = await p.evaluate(async () => {
    const R = await import("/js/lib/mischiefrules.js"), { BOARDS, KINDS } = await import("/js/data/mischief.js"), A = await import("/js/lib/mischiefart.js"), out = [], long = [], d = () => 1 + Math.floor(Math.random() * 6);
    for (const k of KINDS) {
      const B = BOARDS[k]; if (B.at.length !== B.lanes.length || new Set(B.lanes.map((l) => l.length)).size !== 1) out.push(`${k}: the ways in aren't even`);
      for (const n of [...A.NEED[k], "m" + k]) if (!/image/.test((await fetch(`/brand/mischief/bits/${n}.webp`)).headers.get("content-type"))) out.push(`no picture ${n}`);
      for (const n of [4, 5, 6, 7, 8]) {
        const turns = []; const G0 = R.newGame(k, n), share = B.lanes.map((_, l) => G0.lane.filter((x) => x === l).length); if (Math.max(...share) > Math.ceil(n / B.lanes.length) || G0.lane.some((l) => l < 0)) out.push(`${k} with ${n}: ways in ${G0.lane}`);
        for (let g = 0; g < 120; g++) { const G = R.newGame(k, n); let t = 0; race: for (; t < 4000; t++) for (const v of [d(), d()]) { const p = t % n, l = R.moves(G, p, v), m = R.choose(G, p, l, .7); if (l.some((q) => q.to < G.home && !R.spotOf(G, p, q.to))) out.push("a move to nowhere"); if (m) { const foe = R.make(G, p, m); if (foe && foe[0] === p) out.push("caught yourself"); } const on = new Map(); G.at.forEach((a, q) => a.forEach((e) => { const s = R.space(G, q, e); if (s >= 0) { if (on.has(s)) out.push("two on one space"); on.set(s, 1); } })); if (R.won(G) >= 0) break race; } turns.push(t); }
        turns.sort((a, b) => a - b); long.push(`${k} ${n}: ${turns[60]}`); if (turns[60] > 95 || turns[60] < 30) out.push(`${k} with ${n} takes ${turns[60]} turns`);
      }
    }
    return { out: [...new Set(out)], long };
  }); r.out.forEach((b) => errors.push(`rules: ${b}`)); console.log(`rules checked. Turns in the middle game: ${r.long.join(", ")}`); await ctx.close();
}
const state = (p) => p.evaluate(() => ({ over: !!document.querySelector(".cs-page, .cashier, .es, .result"), film: document.querySelector(".film:not(.out)")?.getAttribute("aria-label") || "", keys: document.querySelectorAll(".mc-key").length, pick: !!document.querySelector("#mcp"), on: !!document.querySelector("#mc") }));
async function tvPlay(p, tag, end) {
  let s, rolls = 0, picks = 0, n = 0; const seen = new Set();
  while (Date.now() < end) {
    s = await state(p); if (s.over || errors.some((e) => /game stopped/.test(e))) break; if (s.film) { if (!seen.has(s.film)) { seen.add(s.film); await p.waitForTimeout(/winner/.test(s.film) ? 700 : 900); await shot(p, `${tag}-${s.film.toLowerCase().replace(/[^a-z]+/g, "-")}`); } if (!/winner/.test(s.film)) await p.keyboard.press("Enter"); await p.waitForTimeout(200); continue; }
    if (s.pick) { await shot(p, `${tag}-windows`); await p.keyboard.press("Enter"); await p.waitForTimeout(200); continue; }
    if (s.keys) { s.keys > 1 ? picks++ : rolls++; await shot(p, `${tag}-${s.keys > 1 ? "pick" + Math.min(3, picks) : "roll"}`); if (s.keys > 1 && Math.random() < .5) await p.keyboard.press("ArrowRight"); await p.keyboard.press("Enter"); } else if (++n % 25 === 0 && s.on && n <= 200) await shot(p, `${tag}-play${n / 25}`);
    await p.waitForTimeout(60);
  }
  check(s.over, `${tag} did not finish`); await p.waitForTimeout(900); await shot(p, `${tag}-result`); return { rolls, picks, seen };
}
async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await fast(ctx, 6); const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/app/?nobrief&nowelcome&window=${WIN}#/${ID}`); await p.locator(".lobby-start").waitFor(); await p.waitForTimeout(400); await shot(p, "solo-lobby"); await p.locator(".lobby-start").click(); await p.locator(".fp .lobby-start").click({ timeout: 3000 }).catch(() => {});
  const r = await tvPlay(p, "solo", Date.now() + 230_000); console.log(`solo: ${r.rolls} rolls, ${r.picks} choices, saw ${[...r.seen].join(" / ")}`); check(r.rolls > 2 && r.picks > 0, "solo: never asked for anything"); check(r.seen.size === 2, "solo: a film is missing");
  const sent = await p.evaluate(async (id) => (await fetch(`/api/scores/${id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Test", score: 900 }) })).status, ID); check(sent === 200, `the board refused a score (${sent})`); await ctx.close();
}
async function party() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await fast(ctx, 7); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?nobrief&nowelcome&window=${WIN}`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name, i) => {
    await tv.waitForTimeout(i * 120); const side = i % 2 === 1, c = await browser.newContext(side ? { viewport: { width: i % 4 === 1 ? 735 : 951, height: i % 4 === 1 ? 339 : 585 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { ...devices["iPhone 13"] }); await fast(c, 7); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); return ph;
  }));
  await tv.evaluate((id) => { location.hash = "#/" + id; }, ID); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(700); await tv.locator(".lobby-start").click();
  let on = true, rolls = 0, picks = 0; const pages = new Set();
  const fingers = phones.map(async (ph, i) => { while (on) {
    const s = await ph.evaluate(() => { const k = [...document.querySelectorAll(".mcf-key")], r = k.map((e) => e.getBoundingClientRect()); return { on: !!document.querySelector(".mcf"), keys: k.length, step: document.querySelector(".mcf")?.dataset.step || "", off: r.some((q) => q.left < -1 || q.top < 0 || q.right > innerWidth + 1 || q.bottom > innerHeight + 1), small: r.some((q) => q.width < 60 || q.height < 60), wide: document.documentElement.scrollWidth > innerWidth + 1 }; }).catch(() => ({}));
    check(!s.wide && !s.off && !s.small, `phone ${i}: the ${s.step} page doesn't fit`); if (s.on) { const tag = `phone${i % 2 ? "-side" + (i % 4 === 1 ? "" : "-duo") : ""}-${s.step}`; if (!pages.has(tag)) { pages.add(tag); await ph.waitForTimeout(90); await shot(ph, tag); } }
    if (s.keys) { s.keys > 1 ? picks++ : rolls++; await ph.locator(".mcf-key").nth(Math.floor(Math.random() * s.keys)).tap({ timeout: 700, force: true }).catch(() => {}); } await ph.waitForTimeout(70);
  } });
  const r = await tvPlay(tv, `party${N}`, Date.now() + 400_000); await tv.waitForTimeout(500); on = false; await Promise.all(fingers); console.log(`party of ${N}: ${rolls} rolls and ${picks} choices from phones, saw ${[...r.seen].join(" / ")}; phones showed ${[...pages].join(", ")}`); check(rolls > 3 && picks > 1, "the phones never rolled"); await ctx.close();
}
async function shapes() {
  await Promise.all([[1920, 1080, "tv"], [1024, 768, "4x3"], [2560, 1080, "wide"], [780, 360, "sideways"]].map(async ([w, hh, tag], i) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: hh }, isMobile: hh < 500, hasTouch: hh < 500 }), p = await ctx.newPage(); watch(p, tag); await p.addInitScript(() => localStorage.setItem("x", "1")); await p.goto(`${base}/app/?nobrief&nowelcome#/${ID}`);
    await p.evaluate(async ([kind, n]) => { // the stage on its own, with as many players as it takes
      const S = await import("/js/lib/mischiefstage.js"), R = await import("/js/lib/mischiefrules.js"), { AVATARS } = await import("/js/data/avatars.js"), all = ["You", "Maximilian", "Ribbit", "Bea", "Dave", "Betty", "Steve", "Christopher J"].slice(0, n).map((name, i) => ({ id: "s" + i, name, icon: AVATARS[i * 2].id, color: `--p${i + 1}` }));
      document.body.classList.add("ingame"); document.body.dataset.felt = "lk-mischief"; await S.windowReady(kind, all); const G = R.newGame(kind, n); G.at = all.map((_, p) => [p % 3 ? 4 + p * 3 : 0, p % 4 ? 9 + p * 2 : p ? G.home : 0]); const body = document.createElement("main"); document.body.append(body); const T = await S.mischiefStage({ body }, all.map((p) => ({ p, name: p.name })), G); window.T = T; window.G = G; T.turn(1); setTimeout(() => T.choose(1, R.moves(G, 1, 5), 5, "Who takes this?", () => {}), 1800);
    }, [["garden", "peacock", "lamp", "seasons"][i], 8]); await p.waitForTimeout(3600); await shot(p, `shape-${tag}`); await ctx.close();
  }));
}
for (const [name, f] of Object.entries({ rules, solo, party, shapes })) if (!only || only === name) await f();
await browser.close(); console.log(errors.length ? `${errors.length} problems:\n${errors.join("\n")}` : "Mischief in Colour: all good"); process.exit(errors.length ? 1 : 0);
