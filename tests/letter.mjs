// Take Me to Your Letter: checks the words and the sums, then plays it alone and with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/letter.mjs http://127.0.0.1:8787 [shots-dir or -] [rules|solo|party|shapes|scenes] [phones, 1 to 8]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3] === "-" ? "" : process.argv[3], only = process.argv[4], N = +(process.argv[5] || 4), errors = [], ID = "take-me-to-your-letter", K = 7;
const check = (ok, what) => { if (!ok) errors.push(what); }, browser = await chromium.launch();
const fast = (ctx, k) => ctx.addInitScript((k) => { const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval; performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / k, ...a); window.setInterval = (f, ms, ...a) => si(f, Math.max(4, (ms || 0) / k), ...a); }, k);
const watch = (p, who) => { p.on("pageerror", (e) => { errors.push(`${who}: ${e.message}`); console.log(who, e.stack); }); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set(), shot = async (p, name) => { if (shots && !taken.has(name)) { taken.add(name); await p.screenshot({ path: `${shots}/${name}.jpg`, type: "jpeg", quality: 88 }).catch(() => {}); } };
const open = (p) => p.goto(`${base}/app/?nobrief&nowelcome#/${ID}`).then(() => p.locator(".lobby-start").waitFor());
/** Skips a film. A film whose Skip needs a second press on a slow machine still counts once. */
const film = async (p, count = () => {}) => { const b = p.locator(".film:not(.out) .film-skip"); if (!await b.count()) return false; const src = await b.first().evaluate((e) => { const f = e.closest(".film"); if (f.dataset.seen) return ""; f.dataset.seen = 1; return (f.querySelector("video")?.currentSrc || "drawn").split("/").pop(); }).catch(() => ""); if (src) count(src); await p.waitForTimeout(300); await b.click({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(200); return true; };
const state = (p) => p.evaluate(() => { const $ = (q) => document.querySelector(q), t = (e) => e?.textContent || ""; return { over: !!$(".es, .cs-page"), on: !!$(".ly"), scene: !!$(".ly.scene"), pick: !!$(".ly.pick"), solving: !!$(".ly.solving"), btns: [...document.querySelectorAll(".ly-btn")].map(t), big: t($(".ly-big.on b")), round: t($(".ly-round")), cash: [...document.querySelectorAll(".ly-cash")].map((e) => +t(e).replace(/[$,]/g, "")), won: !!$(".ly-holo.won"), head: t($(".ly-head")), msg: [...document.querySelectorAll(".ly-msg > *")].map(t) }; });

async function rules() {
  const ctx = await browser.newContext(), p = await ctx.newPage(); await p.goto(`${base}/app/?nobrief&nowelcome`);
  const bad = await p.evaluate(async () => {
    const R = await import("/js/lib/letterrules.js"), { ALL_MESSAGES, GOING_UP, ALIEN } = await import("/js/data/letterphrases.js"), out = [], ok = (v, w) => v || out.push(w), seen = new Set();
    for (const { text, head } of ALL_MESSAGES) { ok(/^[A-Z' ]+$/.test(text) && !/ {2}|^ | $/.test(text), `odd letters: ${text}`); ok(!seen.has(text), `twice: ${text}`); seen.add(text); const r = R.rows(text); ok(r && r.length <= 4 && r.every((x) => x.length <= 14), `doesn't fit: ${text}`); ok(r && r.flat().filter((c) => c.c !== " ").map((c) => c.c).join("") === text.replace(/ /g, ""), `rows lose letters: ${text}`); ok([...text].filter(R.isLetter).length >= 8, `too short: ${text}`); ok(head.length < 28, head); }
    for (let i = 0; i < 400; i++) for (const n of [1, 2, 8]) { const w = R.newWheel(1 + i % 4, n); ok(w.length === 20 && w.filter((x) => x === "abducted").length === 3 && w.filter(R.isPower).length === 5 && w.filter((x) => x === "x2").length === 1 && w.every((x) => x !== undefined), `wheel: ${w}`); if (n > 1) ok(new Set(w.filter(R.isPower)).size === (n > 1 ? 5 : 3), "the same power twice"); }
    const T = "HOUSTON WE HAVE A PROBLEM", S = new Set(["H", "O"]); ok(R.solved(T, "houston we have a problem") && !R.solved(T, "HOUSTON WE HAVE A PROBLEN"), "solved"); const typed = R.blanks(T, S).map((i) => T[i]).join(""); ok(R.fillIn(T, S, typed) === T, "fill in"); ok(R.left(T, S).vowels === 3 && R.count(T, "O") === 3, `left ${JSON.stringify(R.left(T, S))}`);
    const d = R.duds(T, new Set(["X"])); ok(d.length === 4 && d.every((c) => !T.includes(c) && c !== "X"), `duds ${d}`);
    // thousands of computer rounds: every one ends, and nobody asks for a letter twice
    let goes = 0; for (let i = 0; i < 2500; i++) { const { text } = ALL_MESSAGES[i % ALL_MESSAGES.length], shown = new Set(), tried = new Set(); let k = 0, done = false; while (!done && k++ < 300) { const l = R.left(text, shown), can = { spin: l.cons > 0, vowel: l.vowels > 0, solve: true }; if (!l.all) break; const m = R.cpuMove(text, shown, tried, 1000, .4, can); if (!can[m]) { out.push("a move it can't make"); break; } if (m === "solve") { done = R.cpuSolves(text, shown, .4); continue; } const c = R.cpuLetter(text, shown, tried, .4, m === "vowel"); if (!c || tried.has(c)) { out.push(`letter ${c}`); break; } tried.add(c); if (text.includes(c)) shown.add(c); } goes += k; if (k >= 300) out.push(`never ends: ${text}`); }
    console.info("goes a round", goes / 2500); for (const l of [...Object.values(GOING_UP).flat().map((x) => x[1]), ...Object.values(ALIEN).flat()]) ok(l.length < 60, `long line: ${l}`); return [...new Set(out)];
  }); bad.forEach((b) => errors.push(`rules: ${b}`)); console.log("rules checked"); await ctx.close();
}
/** Plays for whoever is on this screen and watches until the scores page. */
async function tvPlay(p, tag, end, mine) {
  let s, films = 0; const reels = []; const saw = new Set(), rounds = new Set();
  while (Date.now() < end) {
    s = await state(p).catch(() => null); if (!s) continue; if (s.over) break; if (await film(p, (src) => { films++; reels.push(src); })) continue; if (s.round) rounds.add(s.round);
    const k = s.scene ? "scene" : s.won ? "won" : s.big ? s.big.replace(/[^a-z]/gi, "").toLowerCase().slice(0, 12) : s.solving ? "solving" : s.pick ? "pick" : s.btns.length ? "act" : s.msg.some(Boolean) ? "play" : ""; if (k && k.length > 1) { if (!saw.has(k)) await shot(p, `${tag}-${k}`); saw.add(k); }
    check(s.cash.every((c) => c >= 0), `${tag}: money below nothing`);
    if (mine && s.solving) await p.evaluate(async () => { const { ALL_MESSAGES } = await import("/js/data/letterphrases.js"), t = [...document.querySelectorAll(".ly-t")], pat = t.map((e) => (e.classList.contains("y") ? e.textContent : ".")).join(""), hit = ALL_MESSAGES.map((m) => m.text.replace(/[^A-Z]/g, "")).find((x) => new RegExp(`^${pat}$`).test(x)) || "E".repeat(pat.length); [...pat].forEach((c, i) => c === "." && document.querySelector(`.ly-k[data-c="${hit[i]}"]`).click()); document.querySelector(".ly-btn.go").click(); }).catch(() => {});
    else if (mine && s.pick) await p.evaluate(() => { const b = [...document.querySelectorAll(".ly-k.can")]; b[Math.floor(Math.random() * b.length)]?.click(); }).catch(() => {});
    else if (mine && s.btns.length) { const open = s.msg.filter((c) => /[A-Z]/.test(c)).length / s.msg.filter((c) => c !== "’").length, i = s.btns.indexOf("Solve it") >= 0 && open > .6 ? s.btns.indexOf("Solve it") : 0; await p.locator(".ly-btn").nth(i).click({ timeout: 400 }).catch(() => {}); }
    await p.waitForTimeout(60);
  }
  check(s?.over, `${tag} did not finish: ${JSON.stringify(s)}`); check(rounds.size === 4, `${tag}: rounds ${[...rounds]}`); await p.waitForTimeout(600); await shot(p, `${tag}-end`); check(films <= 2, `${tag}: ${films} films: ${reels}`); return [...saw];
}
async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, K); const p = await ctx.newPage(); watch(p, "solo"); await open(p); await shot(p, "solo-lobby"); await p.locator(".lobby-start").click();
  console.log("solo saw", (await tvPlay(p, "solo", Date.now() + 160_000, true)).join(", ")); await ctx.close();
}
async function party() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, K); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian L"].slice(0, N).map(async (name, i) => { await tv.waitForTimeout(i * 120); const c = await browser.newContext({ ...devices["iPhone 13"] }), ph = await c.newPage(); watch(ph, name); await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); return ph; }));
  await open(tv); await tv.locator(".lobby-start").click(); const end = Date.now() + 260_000; let done = false; const saw = new Set();
  const pads = phones.map(async (ph, n) => { while (!done && Date.now() < end) {
    const s = await ph.evaluate(() => { const $ = (q) => document.querySelector(q); return { flick: !!$(".lyp-flick .lyp-wheel:not(.spin)"), solve: !!$(".lyp.solve"), keys: document.querySelectorAll(".lyp-k:not(:disabled)").length, who: document.querySelectorAll(".lyp-who .lyp-btn").length, know: !!$(".lyp-know:not(:disabled)"), up: !!$(".lyp.up"), on: !!$(".lyp"), solveIt: [...document.querySelectorAll(".lyp.act .lyp-btn")].some((b) => b.textContent === "Solve it"), full: [...document.querySelectorAll(".lyp-w i.y")].length / Math.max(1, document.querySelectorAll(".lyp-w i:not(.p)").length), off: [...document.querySelectorAll(".lyp > *, .lyp button, .lyp-w i")].some((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }), tall: document.documentElement.scrollHeight - innerHeight }; }).catch(() => ({}));
    const k = s.solve ? "solve" : s.who ? "who" : s.flick ? "act" : s.keys ? "letter" : s.up ? "up" : s.know ? "watch" : s.on ? "page" : ""; if (k && !saw.has(k)) { saw.add(k); await ph.waitForTimeout(80); await shot(ph, `phone-${k}`); } if (s.off) check(false, `phone: something is off the side (${k})`); if (s.on && s.tall > 4) check(false, `phone: ${k} needs scrolling, ${s.tall} px`);
    if (s.solve) await ph.evaluate(async () => { const { ALL_MESSAGES } = await import("/js/data/letterphrases.js"), t = [...document.querySelectorAll(".lyp-w i:not(.p)")], pat = t.map((e) => (e.classList.contains("y") ? e.textContent : ".")).join(""), hit = ALL_MESSAGES.map((m) => m.text.replace(/[^A-Z]/g, "")).find((x) => new RegExp(`^${pat}$`).test(x)) || "E".repeat(pat.length); for (const [i, c] of [...pat].entries()) if (c === ".") [...document.querySelectorAll(".lyp-k")].find((b) => b.textContent === hit[i]).click(); await new Promise((r) => setTimeout(r, 150)); document.querySelector(".lyp-btn.go")?.click(); }).catch(() => {});
    else if (s.flick && s.solveIt && s.full > .7) await ph.locator(".lyp.act .lyp-btn", { hasText: "Solve it" }).tap({ timeout: 400 }).catch(() => {});
    else if (s.flick) { const b = await ph.locator(".lyp-flick").boundingBox({ timeout: 400 }).catch(() => null); if (b) { await ph.mouse.move(b.x + b.width / 2, b.y + b.height * .8); await ph.mouse.down(); await ph.mouse.move(b.x + b.width / 2 + 40, b.y + 20, { steps: 3 }); await ph.mouse.up(); } }
    else if (s.who) await ph.locator(".lyp-who .lyp-btn").first().tap({ timeout: 400 }).catch(() => {}); else if (s.keys) await ph.evaluate(() => { const b = [...document.querySelectorAll(".lyp-k:not(:disabled)")]; b[Math.floor(Math.random() * b.length)]?.click(); });
    else if (s.know && s.full > .5 && Math.random() < .02) { saw.add("shouted"); await ph.locator(".lyp-know").tap({ timeout: 400 }).catch(() => {}); }
    await ph.waitForTimeout(90 + n * 5);
  } });
  const r = await tvPlay(tv, `tv${N}`, end); done = true; await Promise.all(pads); check(["act", "letter", ...(N > 1 ? ["watch"] : [])].every((k) => saw.has(k)), `a phone page is missing, saw ${[...saw]}`); console.log(`party of ${N}: TV saw ${r.join(", ")}; phones saw ${[...saw].join(", ")}`); await ctx.close();
}
/** Other screens: nothing off the edge, the keys are big enough to touch, and no bottom of a post in sight. */
async function shapes() {
  await Promise.all([[1280, 720], [1366, 1024], [2560, 1080], [844, 390, true]].map(async ([w, hh, phone]) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: hh }, isMobile: !!phone, hasTouch: !!phone }); await fast(ctx, 3); const p = await ctx.newPage(); watch(p, `${w}x${hh}`); await open(p); await p.locator(".lobby-start").click();
    for (let i = 0; i < 700 && !await p.locator(".ly-btn").count(); i++) { await film(p); await p.waitForTimeout(40); } await p.waitForTimeout(500); await shot(p, `shape-${w}x${hh}`); await p.locator(".ly-btn").first().click(); await p.locator(".ly.pick").waitFor({ timeout: 9000 }).catch(() => {}); await shot(p, `shape-${w}x${hh}-pick`);
    const r = await p.evaluate(() => { const off = [...document.querySelectorAll(".ly-wheel, .ly-holo, .ly-tray, .ly-plate, .ly-acts")].filter((e) => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1; }).map((e) => e.className), k = document.querySelector(".ly-k").getBoundingClientRect(), f = [...document.querySelectorAll(".ly-fence")].at(-1).getBoundingClientRect(); return { off, key: Math.round(k.width), fence: f.left <= 0 && f.right >= innerWidth && f.bottom >= innerHeight }; });
    check(!r.off.length && r.fence && r.key >= (phone ? 24 : 34), `${w}x${hh}: ${JSON.stringify(r)}`); await ctx.close();
  })); console.log("shapes checked");
}
/** Every beam-up, a picture from the middle of each. */
async function scenes() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }), p = await ctx.newPage(); watch(p, "scenes"); await p.goto(`${base}/app/?nobrief&nowelcome`);
  for (const [k, ts] of [["lift", [2, 4]], ["heavy", [2.8, 5.2]], ["dunny", [1.5, 2.8]], ["spat", [1.5, 4.6, 6]], ["cow", [1.1, 2.6, 5]]]) for (const t of ts) {
    await p.evaluate(async ([k, t]) => { const L = await import("/js/lib/letterscenes.js"), { playerChipCanvas } = await import("/js/lib/chips.js"); await L.getPics(); await document.fonts.load("30px Bungee"); const who = await playerChipCanvas("--p3", "slipper", 360, 375, [-22, -33, 144, 150]); let c = document.querySelector("#tst"); if (!c) { c = document.createElement("canvas"); c.id = "tst"; c.width = 1600; c.height = 900; c.style.cssText = "position:fixed;inset:0;z-index:99999"; document.body.append(c); } const g = c.getContext("2d"), s = L.sceneOf(k), [z, x, y] = s.view; g.drawImage(L.pic("field"), 800 - 800 * z + x, 450 - 490 * z + y, 1600 * z, 900 * z); s.draw(g, t, who, s.say); }, [k, t]); await shot(p, `scene-${k}-${t}`);
  } console.log("scenes drawn"); await ctx.close();
}
await Promise.all(Object.entries({ rules, solo, party, shapes, scenes }).filter(([k]) => !only || only === k).map(([, f]) => f()));
await browser.close(); if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); } console.log("Take Me to Your Letter: all good");
