// Greedy Guts: plays thousands of games of the rules, then the real thing at the TV and with phones to the end, through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/greedyguts.mjs http://127.0.0.1:8787 [shots-dir|-] [rules,solo,party,shapes] [phones, 1 to 8]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3] === "-" ? "" : process.argv[3], only = process.argv[4], N = +(process.argv[5] || 3), errors = [], ID = "greedy-guts";
const check = (ok, what) => { if (!ok) errors.push(what); };
const browser = await chromium.launch();
const fast = (ctx, k) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => { errors.push(`${who}: ${e.message}`); console.log(who, e.stack); }); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); p.on("response", (r) => r.status() === 404 && !r.url().includes("/api/") && errors.push(`${who}: missing ${r.url()}`)); };
const taken = new Set(), shot = async (p, name) => { if (shots && !taken.has(name)) { taken.add(name); await p.screenshot({ path: `${shots}/${name}.jpg`, type: "jpeg", quality: 88 }).catch(() => {}); } };
const open = async (p, len = 8) => { await p.goto(`${base}/app/?nobrief&nowelcome#/${ID}`); await p.locator(".lobby-start").waitFor(); await p.waitForTimeout(300); await p.evaluate((n) => [...document.querySelectorAll(".dd-mopt")].find((b) => b.textContent.includes(`${n} cards`)).click(), len); };
const over = (p) => p.evaluate(() => !!document.querySelector(".cs-page, .cashier, .es, .result"));
/** Nothing off the screen, no writing on other writing, and the treasure clear of the top. */
const crowded = (p) => p.evaluate(() => {
  if (!document.querySelector("#gt")) return []; const out = [], W = innerWidth, H = innerHeight, box = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
  const hit = (a, b, m = 9) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > m && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > m, seen = (l) => [...document.querySelectorAll(l)].filter((e) => e.offsetParent !== null && e.textContent.trim());
  const words = seen(".gt-say b, .gt-say p, .gt-plate b, .gt-plate i, .gt-name span, .gt-name b, .gt-lbl, .gt-hint").map((e) => [e, box(e)]).filter(([, r]) => r.width);
  for (const [e, r] of words) if (r.left < 0 || r.right > W + 1 || r.top < 0 || r.bottom > H + 1) out.push(`off the screen: ${e.textContent}`);
  words.forEach(([e, r], i) => words.slice(i + 1).forEach(([f, s]) => e.parentNode !== f.parentNode && hit(r, s) && out.push(`"${e.textContent}" is on "${f.textContent}"`)));
  const say = seen(".gt-say p")[0]; if (say) for (const t of document.querySelectorAll(".gt-tower .gt-thing:not(.drop)")) if (hit(box(say), t.getBoundingClientRect(), 8)) out.push(`treasure on the words: ${say.textContent}`);
  for (const s of document.querySelectorAll(".gt-seat")) { const r = s.getBoundingClientRect(); if (r.bottom > H + 1 || r.left < -1 || r.right > W + 1) out.push("a chest is off the screen"); }
  return out;
});
async function rules() {
  const ctx = await browser.newContext(), p = await ctx.newPage(); await p.goto(`${base}/app/?nobrief&nowelcome`);
  const bad = await p.evaluate(async () => {
    const R = await import("/js/lib/greedyrules.js"), { GUTS } = await import("/js/data/guts.js"), out = [], ok = (v, w) => v || out.push(w), count = (g) => [...g.deck, ...g.used, ...g.under.flat(), ...g.who.flatMap((p) => [...p.pile, ...p.hand, ...p.saved.flat()])].length;
    for (let r = 0; r < 240; r++) {
      const n = 1 + r % 8, len = R.LENGTHS[r % 3][0], g = R.newGame(Array.from({ length: n }, (_, i) => "p" + i), len), all = count(g); R.startTurn(g); let steps = 0, pranks = 0;
      ok(R.now(g).hand.length === 5, "five cards to start"); while (R.step(g, (r % 11) / 10) && steps++ < 6000) { if (g.prank) pranks++; if (!g.winner) ok(R.now(g).hand.length > 0, "an empty hand"); ok(g.piles.every((v) => v >= 0 && v < 12), `a pile of ${g.piles}`); }
      ok(g.winner && !g.who.find((p) => p.id === g.winner).pile.length, `no winner: ${n} players, ${len} cards`); ok(count(g) === all, `cards went missing: ${all} to ${count(g)}`); ok(g.who.filter((p) => !p.pile.length).length === 1, "two winners");
    }
    const g = R.newGame(["a", "b"], 6); g.piles = [0, 5, 10, 11]; const [a, b] = g.who; a.hand = [1, 6, 0, 9, 9]; a.pile = [3, 4, 2]; b.pile = [7, 8];
    ok(!R.playCard(g, { from: "hand", i: 0, to: 1 }), "a 1 on a 5"); ok(R.playCard(g, { from: "hand", i: 0, to: 0 })?.value === 1, "a 1 on nothing"); ok(R.playCard(g, { from: "pile", to: 0 })?.value === 2 && a.pile.length === 2, "the 2 from the pile");
    const w = R.playCard(g, { from: "hand", i: 1, to: 3 }); ok(w?.full && g.prank && g.piles[3] === 0, "a wild 12 brings the pile down"); ok(!R.playCard(g, { from: "hand", i: 0, to: 1 }) && !R.saveCard(g, 0, 0), "nothing before the prank");
    ok(R.givable(a) === 1 && R.doPrank(g, "give", "b")?.n === 1 && a.pile.length === 1 && b.pile.length === 3 && b.pile[2] === 8, "giving"); g.prank = true; ok(!R.pranks(g).includes("give"), "the last card can't be given away"); ok(!R.doPrank(g, "swap", "a"), "swapping with yourself"); ok(R.doPrank(g, "swap", "b") && a.pile[0] === 8 && R.last(b.pile) === 3, "swapping");
    ok(R.saveCard(g, 0, 2) && a.saved[2][0] === 6 && g.turn === 1, "saving ends the turn"); for (const [k, l] of Object.entries(GUTS)) for (const x of l) ok(x.length < 48, `too long (${k}): ${x}`);
    return [...new Set(out)];
  }); bad.forEach((b) => errors.push(`rules: ${b}`)); console.log("rules checked"); await ctx.close();
}
/** Watches the TV until the scores page; does what a lone player does there, with the arrows and OK. */
async function tvPlay(p, tag, end, solo) {
  let was = "", presses = 0, pranks = 0, looks = 0;
  while (Date.now() < end && !(await over(p))) {
    const s = await p.evaluate(() => ({ say: document.querySelector(".gt-say p")?.textContent || "", big: document.querySelector(".gt-big.on b")?.textContent || "", awake: !!document.querySelector(".gt-stage.awake"), ask: !!document.querySelector(".gt-ask"), sel: !!document.querySelector(".gt-stage .sel"), go: !!document.querySelector(".gt-stage button:not(:disabled)"), focus: !!document.activeElement?.closest?.(".gt-stage"), tall: Math.max(0, ...[...document.querySelectorAll(".gt-plate b")].map((x) => +x.textContent)) }));
    if (s.say !== was) { was = s.say; looks++; const bad = await crowded(p).catch(() => []); bad.forEach((b) => errors.push(`${tag}: ${b}`)); if (bad.length) await shot(p, `${tag}-crowded`); if (looks === 3) await shot(p, `${tag}-early`); }
    if (s.tall > 10) await shot(p, `${tag}-tall`); if (s.awake && s.big) await shot(p, /wins|You win/.test(s.big) ? `${tag}-win` : `${tag}-awake`);
    if (solo && s.ask) { await shot(p, `${tag}-ask${pranks % 2}`); if (pranks++ > 40) { check(false, `${tag}: stuck on the pranks`); break; } if (pranks % 3 === 1) await p.keyboard.press("ArrowRight"); check(s.focus, `${tag}: nothing to press on the prank`); await p.keyboard.press("Enter"); await p.waitForTimeout(120); }
    else if (solo && s.go) { if (s.sel) await shot(p, `${tag}-picked`); check(s.focus || (await p.waitForTimeout(150), await p.evaluate(() => !!document.activeElement?.closest?.(".gt-stage") || !document.querySelector(".gt-stage button:not(:disabled)"))), `${tag}: the arrows have nowhere to start`); presses++; if (presses % 7 === 3) await p.keyboard.press("ArrowRight"); await p.keyboard.press("Enter"); await p.waitForTimeout(60); }
    await p.waitForTimeout(40);
  }
  check(await over(p), `${tag} did not finish`); await p.waitForTimeout(1500); await shot(p, `${tag}-result`); return { presses, pranks, looks };
}
async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 5); const p = await ctx.newPage(); watch(p, "solo");
  await open(p); await shot(p, "solo-lobby"); await p.locator(".lobby-start").click(); console.log("solo", await tvPlay(p, "solo", Date.now() + 75_000, true));
  const best = await p.evaluate((id) => JSON.parse(localStorage.getItem("gamesroom:best:" + id))?.best, ID); check(+best >= 0 && +best <= 130, `the best kept is ${best}`); await ctx.close();
}
async function party() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 6); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Maximilian Longname", "Dot", "Eddie", "Fran", "Gus", "Cal"].slice(0, N).map(async (name, i) => {
    await tv.waitForTimeout(i * 700); const c = await browser.newContext(i === 1 ? { ...devices["iPhone SE"] } : i === 2 ? { ...devices["iPhone 13 landscape"] } : { ...devices["iPhone 13"] }); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); return ph;
  }));
  await open(tv); await tv.locator(".lobby-start").click();
  const end = Date.now() + 80_000, saw = new Set(); let done = false, drags = 0, taps = 0, pranks = 0;
  const pads = phones.map(async (ph, i) => { let look = ""; while (!done && Date.now() < end) {
    const s = await ph.evaluate(() => ({ page: document.querySelector(".gp-big")?.textContent || document.querySelector(".gp-title")?.textContent || "", on: !!document.querySelector(".gp:not(.wait):not(.gp-mid):not(.sent)"), list: !!document.querySelector(".gp-list"), tall: document.documentElement.scrollHeight - innerHeight,
      off: [...document.querySelectorAll(".gp > *, .gp .gt-card, .gp-plate")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < -2 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2); }).length, n: document.querySelectorAll(".gp-hold").length })).catch(() => null);
    if (!s) continue; const tag = ["phone", "small", "wide"][i] || "phone", kind = s.page.replace(/^.*’s turn/, "waiting").replace(/\W+/g, "-").toLowerCase(); if (s.page) saw.add(kind.replace(/^.*wins-/, "lost"));
    if (s.page && look !== kind + s.n) { look = kind + s.n; if (s.off) check(false, `${tag}: ${s.off} things off the screen (${s.page})`); if (s.tall > 2) check(false, `${tag}: has to scroll by ${s.tall} (${s.page})`); if (s.off || s.tall > 2) await shot(ph, `${tag}-bad`); await shot(ph, `${tag}-${kind}`); }
    if (s.list) { pranks++; await ph.locator(".gp-list button").nth(pranks % 2).tap({ timeout: 400 }).catch(() => {}); }
    else if (s.on) {
      const go = ph.locator(".gp :is(.gp-own, .gp-slot, .gp-hold).go"), any = await go.count(), pick = any ? go.first() : ph.locator(".gp-hold").first();
      if (any && drags <= taps && i !== 2 && drags < 8) { const a = await pick.boundingBox().catch(() => null); if (a) { const at = await ph.evaluate(() => { const b = document.querySelector(".gp :is(.gp-own, .gp-slot, .gp-hold).go"), v = b?.querySelector("b")?.textContent, p = [...document.querySelectorAll(".gp-plate")].find((x) => !v || +x.querySelector("b").textContent + 1 === +v), r = p?.getBoundingClientRect(); return r && [r.left + r.width / 2, r.top + r.height / 2]; });
        if (at) { drags++; const x = a.x + a.width * .3, y = a.y + a.height / 2; await ph.mouse.move(x, y); await ph.mouse.down(); await ph.mouse.move((x + at[0]) / 2, (y + at[1]) / 2); await ph.mouse.move(at[0], at[1], { steps: 3 }); await shot(ph, `${tag}-drag`); await ph.mouse.up(); } } }
      else { taps++; await pick.tap({ timeout: 400, force: true, position: { x: 8, y: 20 } }).catch(() => {}); await shot(ph, `${tag}-picked`); await ph.locator(any ? ".gp-plate.go" : ".gp-slot.into").first().tap({ timeout: 250, force: true }).catch(() => {}); }
    }
    await ph.waitForTimeout(110);
  } });
  const r = await tvPlay(tv, `tv${N}`, end, false); await tv.waitForTimeout(500); done = true; await Promise.all(pads);
  if (N > 1) for (const k of ["waiting", "your-turn", "you-win-", "lost"]) check(saw.has(k), `the phones never showed "${k}"`); check(drags > 0 && taps > 0, "no cards dragged or tapped"); console.log(`party of ${N}: ${taps} taps, ${drags} drags, ${pranks} on the prank page, saw ${[...saw].join(" | ")}`, r); await ctx.close();
}
/** Other screen shapes. */
async function shapes() {
  await Promise.all([[1280, 720], [1024, 768], [2560, 1080], [844, 390, true]].map(async ([w, hh, phone]) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: hh }, isMobile: !!phone, hasTouch: !!phone }); await fast(ctx, 4); const p = await ctx.newPage(), tag = `shape-${w}x${hh}`; watch(p, tag);
    await open(p); await p.locator(".lobby-start").click(); console.log(tag, await tvPlay(p, tag, Date.now() + 85_000, true)); await ctx.close();
  }));
}
await Promise.all(Object.entries({ rules, solo, party, shapes }).filter(([k]) => !only || only.split(",").includes(k)).map(([, f]) => f()));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Greedy Guts: all good");
