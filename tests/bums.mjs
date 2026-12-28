// Bums on Seats: checks the questions and the answer matching, then plays it alone and with phones to the end through the real Worker (run `npm run dev:nologin` first).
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
    const R = await import("/js/lib/bumsrules.js"), { QUESTIONS: Q, WHO } = await import("/js/data/bumsquestions.js"), { DICKIE } = await import("/js/data/bumslines.js"), out = [], ok = (v, w) => v || out.push(w);
    ok(Q.length >= 60 && new Set(Q.map((q) => q.q)).size === Q.length, "questions"); ok(new Set(WHO).size === WHO.length && WHO.every((w) => w.length < 60), "votes");
    for (const q of Q) { const s = q.a.reduce((n, a) => n + a.n, 0); ok(q.a.length === 6 && s <= 100 && s >= 80, `${q.q}: ${s} people`); ok(q.a.every((a, i) => !i || a.n <= q.a[i - 1].n), `${q.q}: order`); q.a.forEach((a, i) => [a.text, ...a.say, a.text.toUpperCase() + "!"].forEach((t) => ok(R.match(q, t) === i, `${q.q}: "${t}" is not number ${i}`))); }
    const f = (t) => Q.find((q) => q.q.includes(t)), says = (t, s) => f(t).a[R.match(f(t), s)]?.text || "";
    for (const [t, s, want] of [["fallen asleep", "on the buss", "The bus"], ["fallen asleep", "at my desk", "Work"], ["fallen asleep", "cinma", "The cinema"], ["fallen asleep", "a", ""], ["fallen asleep", "", ""], ["lose at least", "banana", ""], ["lose at least", "my car keys", "Keys"], ["fold", "fitted sheets", "A fitted sheet"], ["dentist", "I floss everyday", "I floss"]]) ok(says(t, s) === want, `"${s}" gave "${says(t, s)}", not "${want}"`);
    ok(R.picked([1, 1, 2, -1], 4).top.join() === "1" && R.picked([-1], 3).top.length === 0 && R.picked([0, 2], 3).top.join() === "0,2", "picked"); ok(R.seatsFor(62, 62).join() === "50,50" && R.seatsFor(56, 38).join() === "56,38", "seats");
    for (let i = 0; i < 3000; i++) ok(R.cpuSays(Q[i % Q.length], Math.random(), 3).length <= 3, "computer players say too much"); for (const l of Object.values(DICKIE).flat()) ok(l.length < 66, `long line: ${l}`); return [...new Set(out)];
  })).forEach((b) => errors.push(`rules: ${b}`)); console.log("rules checked"); await ctx.close();
}
const state = (p) => p.evaluate(() => { const $ = (q) => document.querySelector(q), t = (e) => e?.textContent || ""; return { over: !!$(".es, .cs, .cashier, .cs-btns"), on: !!$("#bm"), q: t($(".bm-q")), big: $(".bm-big.on") ? t($(".bm-big b")) : "", input: !!$(".bm-in:not(:disabled)"), opts: document.querySelectorAll(".bm-opts .bm-btn").length, can: document.querySelectorAll(".bm-scr.can").length, lit: document.querySelectorAll(".bm-scr.on").length, dim: document.querySelectorAll(".bm-scr.dim").length, wide: !!$(".bm-row.wide"), tot: [...document.querySelectorAll(".bm-score small")].map((e) => parseInt(t(e)) || 0), tags: document.querySelectorAll(".bm-tag").length,
  spill: [...document.querySelectorAll(".bm-scr > span, .bm-q, .bm-line")].filter((e) => e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).textOverflow !== "ellipsis" && e.clientWidth).map((e) => t(e)) }; });
/** Some answers to the question on the screen, good and daft. */
const ideas = (p, q) => p.evaluate(async (q) => { const { QUESTIONS } = await import("/js/data/bumsquestions.js"), x = QUESTIONS.find((y) => y.q === q); return x ? [...x.a.map((a) => a.text), "A trombone"].sort(() => Math.random() - .5) : []; }, q);
async function tvPlay(p, tag, end, mine) {
  let s; const saw = new Set(), tot = [0, 0]; let n = 0;
  while (Date.now() < end) {
    s = await state(p).catch(() => null); if (!s) continue; if (s.over) break; if (!s.on) { await p.waitForTimeout(80); continue; }
    const k = s.big ? s.big.replace(/[^a-z]/gi, "").toLowerCase() : s.input ? "typing" : s.opts ? "choose" : s.can ? "vote" : s.dim && !s.wide ? "missed" : s.lit >= 3 && !s.wide ? "reveal" : s.lit === 2 && s.wide ? `two-${s.tot.some(Boolean) ? "scored" : "first"}` : ""; if (k) { if (!saw.has(k)) { await p.waitForTimeout(170); await shot(p, `${tag}-${k}`); } saw.add(k); }
    check(!s.spill.length, `${tag}: doesn't fit: ${s.spill}`); s.tot.forEach((v, i) => { check(v >= tot[i], `${tag}: a total went down, ${tot[i]} to ${v}`); tot[i] = Math.max(tot[i], v); }); n = s.tags;
    if (mine && s.input) { const l = await ideas(p, s.q); await p.locator(".bm-in").fill(l[0] || "Cheese").catch(() => {}); await p.keyboard.press("Enter"); } else if (mine && s.opts) await p.locator(".bm-opts .bm-btn").first().click({ timeout: 400 }).catch(() => {}); else if (mine && s.can) await p.locator(".bm-scr.can").nth(1).click({ timeout: 400 }).catch(() => {});
    await p.waitForTimeout(60);
  }
  check(s?.over, `${tag} did not finish: ${JSON.stringify(s)}`); check(["everybodyshout", "backahunch", "readtheroom", "thebigpush"].every((r) => saw.has(r)), `${tag}: rounds, saw ${[...saw]}`); check(tot[0] + tot[1] >= 100, `${tag}: totals ${tot}`); await p.waitForTimeout(900); await shot(p, `${tag}-end`); console.log(`${tag}: ${n} players, ${tot.join(" to ")}, saw ${[...saw].join(", ")}`); return n;
}
async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, K); const p = await ctx.newPage(); watch(p, "solo"); await open(p); await shot(p, "solo-lobby"); await p.locator(".lobby-start").click();
  check(await tvPlay(p, "solo", Date.now() + 150_000, true) === 4, "solo: there should be four players"); await ctx.close();
}
async function party(N) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, K); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian L"].slice(0, N).map(async (name, i) => { await tv.waitForTimeout(i * 120); const c = await browser.newContext({ ...devices["iPhone 13"] }), ph = await c.newPage(); watch(ph, name); await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); return ph; }));
  await open(tv); await tv.locator(".lobby-start").click(); const end = Date.now() + 200_000; let done = false; const saw = new Set();
  const pads = phones.map(async (ph, n) => { while (!done && Date.now() < end) {
    const s = await ph.evaluate(() => { const $ = (q) => document.querySelector(q); return { on: !!$(".bmp"), type: !!$(".bmp-in:not(:disabled)"), q: $(".bmp-q")?.textContent || "", pick: document.querySelectorAll(".bmp-list .bmp-btn").length, vote: document.querySelectorAll(".bmp-who .bmp-btn").length, fb: !!$(".bmp-got .yes, .bmp-got .no"), off: [...document.querySelectorAll(".bmp *")].some((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }), tall: document.documentElement.scrollHeight - innerHeight }; }).catch(() => ({}));
    const k = s.fb ? "push" : s.type ? "type" : s.pick ? "pick" : s.vote ? "vote" : s.on ? "watch" : ""; if (k && !saw.has(k)) { saw.add(k); await ph.waitForTimeout(80); await shot(ph, `phone-${k}`); } if (s.off) check(false, `phone: something is off the side (${k})`); if (s.on && s.tall > 4) check(false, `phone: ${k} needs scrolling, ${s.tall} px`);
    if (s.type) { const l = await ideas(ph, s.q).catch(() => []); await ph.locator(".bmp-in").fill(l[0] || "Cheese", { timeout: 400 }).catch(() => {}); await ph.locator(".bmp-go").click({ timeout: 400 }).catch(() => {}); } else if (s.pick) await ph.locator(".bmp-list .bmp-btn").first().tap({ timeout: 400 }).catch(() => {}); else if (s.vote) await ph.locator(".bmp-who .bmp-btn").nth(n % 3).tap({ timeout: 400 }).catch(() => {});
    await ph.waitForTimeout(260 + n * 30);
  } });
  const got = await tvPlay(tv, `tv${N}`, end); done = true; await Promise.all(pads); check(got === Math.max(4, N + N % 2), `party of ${N}: ${got} players on screen`); check(["type", "pick", "vote", "push", "watch"].every((k) => saw.has(k)), `a phone page is missing, saw ${[...saw]}`); await ctx.close();
}
/** Other screens: nothing off the edge, and the writing keeps clear of the audience. */
async function shapes() {
  await Promise.all([[1280, 720], [1366, 1024], [2560, 1080], [844, 390, true]].map(async ([w, hh, phone]) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: hh }, isMobile: !!phone, hasTouch: !!phone }); await fast(ctx, 2); const p = await ctx.newPage(); watch(p, `${w}x${hh}`); await open(p); await p.locator(".lobby-start").click(); await p.locator(".bm-in").waitFor({ timeout: 30_000 }); await p.waitForTimeout(500); await shot(p, `shape-${w}x${hh}`);
    await p.locator(".bm-in").fill("bus"); await p.keyboard.press("Enter"); await p.waitForFunction(() => document.querySelectorAll(".bm-scr.on, .bm-scr.dim").length > 1, null, { timeout: 30_000 }).catch(() => {}); await p.waitForTimeout(700); await shot(p, `shape-${w}x${hh}-reveal`);
    const off = await p.evaluate(() => { const b = (q) => document.querySelector(q).getBoundingClientRect(), c = b(".bm-crowd"), k = c.height / 330; return [[...document.querySelectorAll(".bm-scr, .bm-plate, .bm-host, .bm-score")].filter((e) => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1; }).map((e) => e.className), b(".bm-row").bottom > c.top + 38 * k ? "screens over the audience" : "", b(".bm-host").top < c.top + 308 * k ? "Dickie over the audience" : ""].flat().filter(Boolean); });
    check(!off.length, `${w}x${hh}: ${off}`); await ctx.close();
  })); console.log("shapes checked");
}
await Promise.all(Object.entries({ rules, solo, party: () => party(N), shapes }).filter(([k]) => !only || only === k).map(([, f]) => f().catch((e) => errors.push(e.message))));
await browser.close(); if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); } console.log("Bums on Seats: all good");
