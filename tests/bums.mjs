// Bums on Seats: checks the clues and the answer matching, then plays it alone and with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/bums.mjs http://127.0.0.1:8787 [shots-dir or -] [rules|solo|party|shapes] [phones, 1 to 8]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3] === "-" ? "" : process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), errors = [], ID = "bums-on-seats", K = 5;
const check = (ok, what) => { if (!ok) errors.push(what); }, browser = await chromium.launch();
const fast = (ctx, k) => ctx.addInitScript((k) => { const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, raf = window.requestAnimationFrame.bind(window); performance.now = () => t0 + (now() - t0) * k; window.requestAnimationFrame = (f) => raf(() => f(performance.now())); window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / k, ...a); window.setInterval = (f, ms, ...a) => si(f, Math.max(4, (ms || 0) / k), ...a); }, k);
const watch = (p, who) => { p.on("pageerror", (e) => { errors.push(`${who}: ${e.message}`); console.log(who, e.stack); }); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set(), shot = async (p, name) => { if (shots && !taken.has(name)) { taken.add(name); await p.screenshot({ path: `${shots}/${name}.jpg`, type: "jpeg", quality: 88 }).catch(() => {}); } };
const open = (p) => p.goto(`${base}/?nobrief&nowelcome#/${ID}`).then(() => p.locator(".lobby-start").waitFor());

async function rules() {
  const ctx = await browser.newContext(), p = await ctx.newPage(); await p.goto(`${base}/?nobrief&nowelcome`);
  (await p.evaluate(async () => {
    const R = await import("/js/lib/bumsrules.js"), { BOARD, LAST } = await import("/js/data/bumsquestions.js"), { DICKIE } = await import("/js/data/bumslines.js"), out = [], ok = (v, w) => v || out.push(w), all = [...BOARD.flatMap((c) => c.clues), ...LAST];
    ok(BOARD.length >= 40 && new Set(BOARD.map((c) => c.name)).size === BOARD.length, "categories"); BOARD.forEach((c) => ok(c.clues.length === 4 && c.name.length <= 26, c.name)); ok(new Set(all.map((q) => q.q)).size === all.length, "the same clue twice");
    for (const q of all) { const a = q.a[0]; ok(q.q.length <= 104 && a.text && q.no.length === 3 && new Set([a.text, ...q.no]).size === 4, `${q.q}: size`); [a.text, ...a.say, a.text.toUpperCase() + "!", "the " + a.text].forEach((t) => ok(R.right(q, t), `${q.q}: "${t}" should be right`)); [...q.no, "banana split", "", "x"].forEach((t) => ok(!R.right(q, t), `${q.q}: "${t}" should be wrong`)); ok(!q.q.toLowerCase().includes(a.text.toLowerCase()) || a.text.length < 3, `${q.q}: gives the answer away`); }
    const f = (t) => all.find((q) => q.q.includes(t)); for (const [t, s, want] of [["Mona Lisa", "leonardo davinci", true], ["Mona Lisa", "leonardo dicaprio", true], ["Swan Lake", "tchaikovski", true], ["tyrant lizard", "T-Rex", true], ["insulin", "pancrease", true], ["even prime", "3", false], ["hexagon", "sixty", false], ["wisdom teeth", "32 teeth", true]]) ok(R.right(f(t), s) === want, `"${s}" should be ${want}`);
    const w = { L: 40, R: 55 }; ok(R.win(w, "L", 10) === 5 && w.L === 50 && w.R === 50, `win ${JSON.stringify(w)}`); ok(R.win(w, "R", 80) === 50 && w.L === 0 && w.R === 100, "win it all"); ok(R.lose(w, "L", 5) === 0 && R.lose(w, "R", 20) === 20 && w.R === 80, "lose");
    ok([2, 3, 4].map((n) => R.lastRisks(n).join()).join(" ") === "5,10,20 3,7,13 3,5,10", `risks ${[2, 3, 4].map((n) => R.lastRisks(n).join())}`); for (const l of Object.values(DICKIE).flat()) ok(l.length < 66, `long line: ${l}`); return [...new Set(out)];
  })).forEach((b) => errors.push(`rules: ${b}`)); console.log("rules checked"); await ctx.close();
}
const state = (p) => p.evaluate(() => { const $ = (q) => document.querySelector(q), t = (e) => e?.textContent || "", n = (q) => document.querySelectorAll(q).length; return { over: !!$(".es, .cs, .cashier, .cs-btns"), on: !!$("#bm"), q: t($(".bm-q")), clue: t($(".bm-scr:not(.ans) > span")), ans: !!$(".bm-scr.ans"), won: !!$(".bm-scr.ans.on"), big: $(".bm-big.on") ? t($(".bm-big b")) : "", wall: !!$(".bm-wall.on"), mine: !!$(".bm-wall.mine"), buzz: !!$(".bm-buzz:not(:disabled)"), opts: n(".bm-opts .bm-btn"), risk: /risk/.test(t($(".bm-ask"))), seats: [...document.querySelectorAll(".bm-score b")].map((e) => +t(e)), tags: n(".bm-tag"), gone: n(".bm-tile.gone"),
  spill: [...document.querySelectorAll(".bm-scr > span, .bm-q, .bm-line, .bm-cat span, .bm-opts .bm-btn")].filter((e) => e.clientWidth && (e.scrollWidth > e.clientWidth + 2 || (e.matches(".bm-cat span") && e.offsetHeight > 88))).map((e) => t(e)) }; });
/** The answer to the clue on the screen, or now and then something daft. */
const idea = (p, q, daft = .3) => p.evaluate(async ([q, daft]) => { const { BOARD, LAST } = await import("/js/data/bumsquestions.js"), x = [...BOARD.flatMap((c) => c.clues), ...LAST].find((y) => y.q === q); return x && Math.random() > daft ? x.a[0].text : "A trombone"; }, [q, daft]);
async function tvPlay(p, tag, end, mine) {
  let s, n = 0, last = ""; const saw = new Set(), rounds = ["thecheapseats", "theposhseats", "standingroomonly"];
  while (Date.now() < end) {
    s = await state(p).catch(() => null); if (!s) continue; if (s.over) break; if (!s.on) { await p.waitForTimeout(80); continue; }
    const k = s.big ? s.big.replace(/[^a-z]/gi, "").toLowerCase() : s.mine ? "pick" : s.wall ? (s.gone > 6 ? "wall-half" : "wall") : s.risk ? "risk" : s.opts ? "choose" : s.buzz ? "buzz" : s.won ? "right" : s.ans ? "answer" : s.clue ? "clue" : ""; if (k) { if (!saw.has(k)) { await p.waitForTimeout(170); await shot(p, `${tag}-${k}`); } saw.add(k); }
    check(!s.spill.length, `${tag}: doesn't fit: ${s.spill}`); check(s.seats[0] + s.seats[1] <= 106, `${tag}: too many seats, ${s.seats}`); n = s.tags; if (s.seats.every(Number.isFinite)) last = s.seats.join(" to ");
    if (mine && s.mine) await p.locator(".bm-wall.mine .bm-tile:not(.gone)").first().click({ timeout: 400 }).catch(() => {}); else if (mine && s.buzz) await p.locator(".bm-buzz").click({ timeout: 300 }).catch(() => {}); else if (mine && s.opts) { const a = s.risk ? "10 seats" : await idea(p, s.clue).catch(() => ""), b = p.locator(".bm-opts .bm-btn").getByText(a, { exact: true }); await (await b.count() ? b : p.locator(".bm-opts .bm-btn").first()).click({ timeout: 300 }).catch(() => {}); }
    await p.waitForTimeout(60);
  }
  check(s?.over, `${tag} did not finish: ${JSON.stringify(s)}`); check(rounds.every((r) => saw.has(r)), `${tag}: rounds, saw ${[...saw]}`); check(["wall", "clue", "right"].every((r) => saw.has(r)), `${tag}: saw only ${[...saw]}`); await p.waitForTimeout(900); await shot(p, `${tag}-end`); console.log(`${tag}: ${n} players, ${last}, saw ${[...saw].join(", ")}`); return n;
}
async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, K); const p = await ctx.newPage(); watch(p, "solo"); await open(p); await shot(p, "solo-lobby"); await p.locator(".lobby-start").click();
  check(await tvPlay(p, "solo", Date.now() + 230_000, true) === 4, "solo: there should be four players"); await ctx.close();
}
async function party(N) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, K); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian L"].slice(0, N).map(async (name, i) => { await tv.waitForTimeout(i * 120); const c = await browser.newContext({ ...devices["iPhone 13"] }), ph = await c.newPage(); watch(ph, name); await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); return ph; }));
  await open(tv); await tv.locator(".lobby-start").click(); const end = Date.now() + 260_000; let done = false; const saw = new Set();
  const pads = phones.map(async (ph, n) => { while (!done && Date.now() < end) {
    const s = await ph.evaluate(() => { const $ = (q) => document.querySelector(q), c = (q) => document.querySelectorAll(q).length; return { on: !!$(".bmp"), type: !!$(".bmp-in"), q: $(".bmp-q")?.textContent || "", pick: c(".bmp-list .bmp-btn"), board: c(".bmp-tile:not(:disabled)"), buzz: !!$(".bmp-buzz:not(.off)"), wait: !!$(".bmp-buzz.off"), off: [...document.querySelectorAll(".bmp *")].some((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }), tall: document.documentElement.scrollHeight - innerHeight }; }).catch(() => ({}));
    const k = s.type ? "type" : s.pick ? "risk" : s.board ? "board" : s.buzz ? "buzz" : s.wait ? "wait" : s.on ? "watch" : ""; if (k && !saw.has(k)) { saw.add(k); await ph.waitForTimeout(80); await shot(ph, `phone-${k}`); } if (s.off) check(false, `phone: something is off the side (${k})`); if (s.on && s.tall > 4) check(false, `phone: ${k} needs scrolling, ${s.tall} px`);
    if (s.type) { await ph.locator(".bmp-in").fill(await idea(ph, s.q).catch(() => "Cheese"), { timeout: 400 }).catch(() => {}); await ph.locator(".bmp-go").click({ timeout: 400 }).catch(() => {}); } else if (s.pick) await ph.locator(".bmp-list .bmp-btn").nth(n % 3).tap({ timeout: 400 }).catch(() => {}); else if (s.board) await ph.locator(".bmp-tile:not(:disabled)").nth(n % s.board).tap({ timeout: 400 }).catch(() => {}); else if (s.buzz && Math.random() < .5) await ph.locator(".bmp-buzz").tap({ timeout: 300 }).catch(() => {});
    await ph.waitForTimeout(120 + n * 20);
  } });
  const got = await tvPlay(tv, `tv${N}`, end); done = true; await Promise.all(pads); check(got === Math.max(4, N + N % 2), `party of ${N}: ${got} players on screen`); check(["type", "risk", "board", "buzz", "watch"].every((k) => saw.has(k)), `a phone page is missing, saw ${[...saw]}`); await ctx.close();
}
/** Other screens: nothing off the edge, and the writing keeps clear of the seats. */
async function shapes() {
  await Promise.all([[1280, 720], [1366, 1024], [2560, 1080], [844, 390, true]].map(async ([w, hh, phone]) => {
    const tag = `${w}x${hh}`, ctx = await browser.newContext({ viewport: { width: w, height: hh }, isMobile: !!phone, hasTouch: !!phone }); await fast(ctx, 2); const p = await ctx.newPage(); watch(p, tag); await open(p); await p.locator(".lobby-start").click();
    const off = (list) => p.evaluate((list) => { const b = (q) => document.querySelector(q).getBoundingClientRect(), c = b(".bm-crowd"), k = c.height / 330; return [[...document.querySelectorAll(list)].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1); }).map((e) => e.className), /scr/.test(list) && b(".bm-row").bottom > c.top + 38 * k ? "the clue over the seats" : "", /wall/.test(list) && b(".bm-wall").bottom > b(".bm-host").top + 2 ? "the wall over Dickie" : "", b(".bm-host").top < c.top + 308 * k ? "Dickie over the seats" : ""].flat().filter(Boolean); }, list);
    await p.locator(".bm-wall.on").waitFor({ timeout: 40_000 }); await p.waitForTimeout(650); check(!(await off(".bm-wall, .bm-plate, .bm-host, .bm-score")).length, `${tag}: ${await off(".bm-wall, .bm-plate, .bm-host, .bm-score")}`); await shot(p, `shape-${tag}-wall`);
    await p.evaluate(() => { const t = setInterval(() => document.querySelector(".bm-wall.mine .bm-tile:not(.gone)")?.click(), 100); setTimeout(() => clearInterval(t), 90000); }); await p.locator(".bm-scr:not(.ans)").waitFor({ timeout: 40_000 }); await p.waitForTimeout(600); const bad = await off(".bm-scr, .bm-plate, .bm-host, .bm-score, .bm-buzz"); check(!bad.length, `${tag}: ${bad}`); await shot(p, `shape-${tag}`); await ctx.close();
  })); console.log("shapes checked");
}
await Promise.all(Object.entries({ rules, solo, party: () => party(N), shapes }).filter(([k]) => !only || only === k).map(([, f]) => f().catch((e) => errors.push(e.message))));
await browser.close(); if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); } console.log("Bums on Seats: all good");
