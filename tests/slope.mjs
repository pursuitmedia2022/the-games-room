// Uphill Battle: plays solo runs, a TV with phones and every skill test through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/slope.mjs http://127.0.0.1:8787 [shots-dir] [solo|stuck|party|slide|hikes|shapes|chat] [phones, 2 to 8]
import { createRequire } from "node:module";
import { QUESTIONS } from "../site/js/data/questions.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 4), errors = [], ID = "uphill-battle";
const check = (ok, what) => { if (!ok) errors.push(what); };
const ANSWER = new Map(Object.values(QUESTIONS).flat().map((q) => [q.q, q.a]));
const browser = await chromium.launch(), K = 2.5;
const fast = (ctx) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (fn) => raf((t) => fn(t0 + (t - t0) * k));
}, K);
/** Plays whichever skill test is on the screen, as a finger would. window.lazy: does nothing. */
const bot = (ctx) => ctx.addInitScript(() => {
  let held = false, n = 0;
  const go = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, pointerType: "touch", clientX: x, clientY: y, buttons: type === "pointerup" ? 0 : 1 }));
  setInterval(() => {
    const el = document.querySelector(".hk:not(.done)"); if (!el) { held = false; return; } if (window.lazy || el.querySelector(".hk-count")) return; n++;
    const box = el.querySelector(".hk-box").getBoundingClientRect(), at = (x, y) => [box.left + x / 585 * box.width, box.top + y / 1266 * box.height], kind = el.dataset.kind, ring = el.querySelector(".hk-ring"), say = el.querySelector(".hk-plank b").textContent, mid = innerWidth / 2;
    const tap = (...p) => { go(el, "pointerdown", ...p); go(el, "pointerup", ...p); };
    if (kind === "boots" && ring && n % 3 === 0) tap(...at(+ring.getAttribute("cx"), +ring.getAttribute("cy")));
    if (kind === "fire") { if (!held) { held = true; go(el, "pointerdown", mid, 400); } go(el, "pointermove", mid + (n % 2 ? 60 : -60), 400); }
    if (kind === "tent" && +ring.style.opacity && +ring.getAttribute("r") < 50) tap(mid, 400);
    if (kind === "log") { const turn = +(/rotate\((-?[\d.e-]+)deg/.exec(el.querySelector(".hk-chip")?.style.transform || "")?.[1] || 0); Math.abs(turn) > 3 ? go(el, "pointerdown", turn > 0 ? 5 : innerWidth - 5, 400) : go(el, "pointerup", mid, 400); }
    if (kind === "bear") { const up = /FREEZE|saw/.test(say); if (up && held) { held = false; go(el, "pointerup", mid, 400); } else if (!up && !held) { held = true; go(el, "pointerdown", mid, 400); } }
    if (kind === "compass" && n % 25 === 0) tap(mid, 400);
  }, 50);
});
/** Counts the cut scenes. */
const count = (ctx) => ctx.addInitScript(() => { window.chats = []; new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((e) => { if (e.classList?.contains("uc")) window.chats.push(e.dataset.scene); }))).observe(document, { childList: true, subtree: true }); });
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message} ${(e.stack || "").split("\n")[1] || ""}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
const index = (q, opts, right) => { const i = opts.indexOf(ANSWER.get(q)); check(i >= 0, `no right answer on screen: ${q}`); return right ? i : (i + 1) % opts.length; };
const state = (p) => p.evaluate(() => ({ q: document.querySelector(".ss-in .question")?.textContent, live: !!document.querySelector("button.ss-ans:not(:disabled)"), o: [...document.querySelectorAll(".ss-ans")].map((x) => x.dataset.value), done: !!document.querySelector(".ss-ans.correct"),
  big: document.querySelector(".ss-big")?.textContent || "", final: !!document.querySelector(".ss-in.final"), test: !!document.querySelector(".ss-in.test"), hike: document.querySelector(".hk")?.dataset.kind, over: !!document.querySelector(".es"), film: !!document.querySelector(".film:not(.out)"),
  // the board on the sign: spilling over it, or off the edge of it
  spill: [...document.querySelectorAll(".ss-in, .ss-ans .label, .ss-in .question")].filter((e) => e.scrollHeight > e.clientHeight + 10 || e.scrollWidth > e.clientWidth + 2).map((e) => `${e.className || e.tagName}: ${e.textContent}`) }));
/** Phones join a new room. */
async function room(ctx, names) {
  const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = []; for (const name of names) {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c); await bot(c); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click();
    await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); phones.push(ph);
  }
  return { tv, phones, code };
}

/** The rules on the sign wait for Let's go, pressed on the TV or on a phone. */
async function begin(p, name, ph) {
  await p.locator(".ss-go").waitFor({ timeout: 30_000 }); if (ph) await ph.locator(".ub-go").waitFor(); await p.waitForTimeout(5000);
  check(await p.locator(".ss-go").count() === 1, `${name}: the first question did not wait`); const s = await state(p); check(!s.spill.length, `${name}: the rules do not fit: ${s.spill}`);
  await shot(p, `${name}-rules`); if (ph) { await shot(ph, "phone-rules"); await ph.locator(".ub-go").click(); } else await p.locator(".ss-go").click();
}

/** Solo. good(n) = is the nth question answered right? flag: does that reach the top? */
async function solo(name, good, want, flag) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); await bot(ctx); await count(ctx); const p = await ctx.newPage(); watch(p, name);
  await p.goto(`${base}/app/?nobrief&nowelcome#/${ID}`); await p.locator(".lobby-start").waitFor(); if (name === "solo") await shot(p, "solo-lobby", 500); await p.locator(".lobby-start").click(); await begin(p, name);
  let last = "", asked = 0, hikes = 0, was = ""; const end = Date.now() + 240_000;
  while (Date.now() < end) {
    const s = await state(p); if (s.over) break; check(!s.spill.length, `${name}: words do not fit: ${s.spill}`);
    if (s.hike && s.hike !== was) { hikes++; await shot(p, `${name}-hike-${s.hike}`, 2300); } was = s.hike || "";
    if (s.live && /^Who goes back/.test(s.q)) { await shot(p, `${name}-pick`, 250); await p.locator(".ss-ans").first().click({ timeout: 2500 }).catch(() => {}); }
    else if (s.live && s.q !== last) { last = s.q; asked++; if (asked === 4) await shot(p, `${name}-question`, 250); await p.locator(".ss-ans").nth(index(s.q, s.o, good(asked))).click({ timeout: 2500 }).catch(() => {}); }
    else if (s.final) await shot(p, `${name}-final`, 700);
    else if (asked && s.big && !s.hike && !s.test) { await shot(p, `${name}-news${good(asked) ? "-right" : "-wrong"}`, 200); await p.keyboard.press("Enter"); }
    await p.waitForTimeout(40);
  }
  check((await state(p)).over, `${name} did not finish`); await shot(p, `${name}-result`, 900);
  console.log(`${name}: ${asked} questions, ${hikes} skill tests`);
  check(asked >= want, `${name} took ${asked} questions, fewer than ${want}`); check(Math.abs(hikes - Math.floor((asked - 1) / 3)) < 2, `${name}: ${hikes} skill tests`); const rows = await p.locator(".result .scoreboard:not(.hiscores) tr").count(); check(rows === 4, `${name}: ${rows} players on the end page, not 4`);
  const chats = await p.evaluate(() => window.chats); check(Math.abs(chats.length - Math.floor((asked - 1) / 3) - 1) < 2, `${name}: ${chats.length} cut scenes`); check(new Set(chats.slice(0, 6)).size === Math.min(6, chats.length), `${name}: the same scene twice: ${chats}`); console.log(`${name}: scenes ${chats.join(", ")}`);
  const text = await p.locator("main").textContent(); check(flag === null || /reached the flag/.test(text) === flag, /* null: somebody may or may not get there */ `${name}: wrong ending`);
  const sent = await p.evaluate(async (id) => (await fetch(`/api/scores/${id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Test", score: 1000 }) })).status, ID); check(sent === 200, `the board refused a score (${sent})`);
  await ctx.close();
}

/** A party. The second phone is always right. The first leads for eight questions, then gets three wrong in a row and has to slide. The rest are right now and then. */
async function group() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx);
  const { tv, phones, code } = await room(ctx, ["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N));
  await tv.goto(`${base}/app/?nobrief&nowelcome#/${ID}`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click();
  await phones[1].evaluate(() => { window.lazy = true; }); // the one who is always right is no good at skill tests, so the others get their turn at sending somebody back
  await begin(tv, `tv${N}`, phones[N - 1]);
  const pstate = (ph) => ph.evaluate(() => ({ q: document.querySelector(".pk-q")?.textContent, o: [...document.querySelectorAll(".pk-tiles:not(.locked) .pk-tile .t")].map((x) => x.textContent), page: document.querySelector(".ub-big")?.textContent || "", pick: !!document.querySelector(".ub-pick"), hike: document.querySelector(".hk:not(.done)")?.dataset.kind }));
  let asked = 0, last = "", picks = 0; const end = Date.now() + 420_000, T = `tv${N}-`, saw = new Set(), tests = new Set();
  while (Date.now() < end) {
    const t = await state(tv); if (t.over) break; check(!t.spill.length, `TV: words do not fit: ${t.spill}`);
    if (t.q && t.q !== last && !t.done) { last = t.q; asked++; }
    if (t.q && !t.done && [1, 2, 5, 9, 14].includes(asked)) await shot(tv, `${T}question${asked}`, 250);
    if (t.test) await shot(tv, `${T}test`, 250); if (t.final) await shot(tv, T + "final", 1100);
    if (/slides|Down you go|choosing|wins!/.test(t.big) && !t.final) await shot(tv, `${T}${/slides/.test(t.big) ? "slide" : /Down/.test(t.big) ? "sent" : "testwon"}`, 450);
    if (t.big && !t.final && !t.test && asked) await shot(tv, `${T}news${asked % 4}`, 250);
    await Promise.all(phones.map(async (ph, i) => {
      const s = await pstate(ph).catch(() => null); if (!s) return;
      if (s.hike) { tests.add(s.hike); if (i === 0) await shot(ph, `phone-hike-${s.hike}`, 900); }
      else if (s.pick) { picks++; await shot(ph, "phone-pick", 100); await ph.locator(".ub-row").first().click({ timeout: 800 }).catch(() => {}); }
      else if (s.page) { const k = /Up you go|Stuck|slipped|slide|So close|You win|wins|Get ready|Whoa|Nice work|won that one|Skill test/.exec(s.page)?.[0]; if (k) { saw.add(k); await shot(ph, `phone-${k.replace(/\W/g, "").toLowerCase()}`, 60); } }
      else if (s.q && s.o.length) { if (i === 0) await shot(ph, "phone-question"); if (i === 1) await ph.waitForTimeout(250);
        const right = i === 1 || (i === 0 ? asked < 8 || asked > 10 : (asked * 7 + i * 5) % 10 < 6); await ph.locator(".pk-tile").nth(index(s.q, s.o, right)).click({ timeout: 600, force: true }).catch(() => {}); }
    }));
    if (asked > 1 && t.big && !t.final && !t.test) await tv.keyboard.press("Enter");
    await tv.waitForTimeout(30);
  }
  check((await state(tv)).over, "party did not finish"); await shot(tv, T + "result", 1500); await shot(phones[0], "phone-result", 300);
  check(asked >= 20 && asked < 45, `party asked ${asked} questions`); check(tests.size >= 5, `only saw the tests ${[...tests]}`); check(picks > 2, `somebody was sent back ${picks} times`);
  for (const k of ["Up you go", "Stuck", "slipped", "wins", "Whoa", "won that one", "You win"]) check(saw.has(k), `a phone screen is missing: ${k}`);
  console.log(`party of ${N} (${code}): ${asked} questions, ${picks} sent back, tests ${[...tests].join(", ")}, phones saw ${[...saw].join(", ")}`);
  await ctx.close();
}
/** Two players: the leader gets three wrong in a row and has to slide down to the other one. Nobody plays the skill test. */
async function slide() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); const { tv, phones } = await room(ctx, ["Ann", "Bea"]);
  await tv.goto(`${base}/app/?nobrief&nowelcome#/${ID}`); await tv.locator(".lobby-start").click(); for (const ph of phones) await ph.evaluate(() => { window.lazy = true; });
  await begin(tv, "slide", phones[1]);
  let asked = 0, last = "", slid = false; const end = Date.now() + 120_000;
  while (Date.now() < end && !slid) {
    const t = await state(tv); if (t.q && t.q !== last && !t.done) { last = t.q; asked++; for (const [i, ph] of phones.entries()) { await ph.locator(`.pk-q:has-text(${JSON.stringify(t.q)})`).waitFor(); const o = await ph.locator(".pk-tile .t").allTextContents(); await ph.locator(".pk-tile").nth(index(t.q, o, asked === 1 || (i === 0 && asked === 2))).click({ force: true }); } }
    slid = /Ann slides/.test(t.big); await tv.waitForTimeout(30);
  }
  check(slid && asked === 5, `the leader did not slide (question ${asked})`); await shot(tv, "slide", 200); await shot(phones[0], "phone-slide", 300);
  const y = await tv.evaluate(() => [...document.querySelectorAll(".ss-p[data-pid]")].map((e) => e.style.transform.split(",")[1])); check(y[0] === y[1], `not level after the slide: ${y}`); await ctx.close();
}
/** Every skill test on a phone upright, a phone sideways and a TV: it can be won, and doing nothing earns next to nothing. */
async function hikes() {
  for (const [label, w, hh, k] of [["phone", 390, 844, false], ["small", 375, 600, false], ["side", 844, 390, false], ["tv", 1600, 900, true]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: hh }, hasTouch: !k }); await fast(ctx); await bot(ctx); const p = await ctx.newPage(); watch(p, `hikes ${label}`); await p.goto(base + (hh > w ? "/play" : "/?nobrief&nowelcome"));
    for (const kind of ["boots", "fire", "tent", "log", "bear", "compass"]) for (const lazy of label === "phone" ? [false, true] : [false]) {
      const run = p.evaluate(async ([kind, lazy, keys]) => { window.lazy = lazy; document.body.dataset.felt = "lk-slope"; const { hike } = await import("/js/lib/hikes.js"), { chipEl } = await import("/js/lib/players.js"), n = () => {};
        return new Promise((r) => { const off = hike(document.body, kind, { chip: chipEl({ color: "--p2", icon: "nana" }), keys, feel: { tick: n, thunk: n, good: n, bad: n }, done: (x) => { off(); r(x); } }); }); }, [kind, lazy, k]);
      if (!lazy) await shot(p, `hike-${label}-${kind}`, 2500); const r = await run; console.log(`${label} ${kind}${lazy ? " (nobody playing)" : ""}: ${r.s} ${r.t}`);
      if (lazy) check(r.s < 200, `${kind}: doing nothing scores ${r.s}`); else check(kind === "compass" ? r.s >= 0 : r.s > 400, `${label} ${kind} can't be won: ${r.s}`);
      const left = await p.locator(".hk").count(); check(!left, `${kind} left something behind`);
    }
    await ctx.close();
  }
}
/** The question on other screen shapes: everything has to stay on the screen. */
async function shapes() {
  for (const [w, hh, phone] of [[1280, 720], [1920, 1080], [1366, 1024], [1280, 800], [2560, 1080], [844, 390, true]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: hh }, isMobile: !!phone, hasTouch: !!phone }); await fast(ctx); const p = await ctx.newPage(); watch(p, `${w}x${hh}`);
    await p.goto(`${base}/app/?nobrief&nowelcome#/${ID}`); await p.locator(".lobby-start").waitFor(); await p.locator(".lobby-start").click(); await begin(p, `shape-${w}x${hh}`); await p.locator(".ss-in.ask").waitFor({ timeout: 30_000 }); await p.waitForTimeout(500);
    const off = await p.evaluate(() => [...document.querySelectorAll(".ss-sign, .ss-chip, .ss-name, .ss-turn")].filter((e) => { const r = e.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map((e) => e.className));
    check(!off.length, `${w}x${hh}: off the screen: ${off}`); await shot(p, `shape-${w}x${hh}`); await ctx.close();
  }
  console.log("shapes checked");
}
/** The cut scenes: every picture is there, every comment fits, and on every screen shape the words, the signature and the characters stay on the screen and clear of each other. */
async function chat() {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } }), p = await ctx.newPage(); watch(p, "scenes"); await p.goto(`${base}/app/?nobrief&nowelcome`); await p.waitForTimeout(800);
  errors.push(...await p.evaluate(async () => {
    const { SCENE, OWN } = await import("/js/data/slopelines.js"), { AVATARS } = await import("/js/data/avatars.js"), out = [], need = new Set(), D = "/brand/slope/scenes/"; document.body.dataset.felt = "lk-slope"; await document.fonts.load('50px "Alfa Slab One"');
    if (Object.keys(SCENE).length < 6) out.push("too few scenes");
    for (const [n, S] of Object.entries(SCENE)) { need.add(`${D}${n}.webp`).add(`${D}bg-${S.bg}.webp`); if (S.lines.length < 8) out.push(`too few comments for ${n}`); }
    for (const a of AVATARS) { if (!OWN[a.id]) out.push(`${a.n} has nothing to say`); need.add(`/brand/signatures/${a.pic}.svg`); for (let v = -35; v <= 35; v += 7) { const f = `${v < 0 ? "-l" : "-"}${Math.abs(v)}.webp`; need.add(`${D}chips/${a.pic}${f}`); if (a.pic !== "tony" && (v <= 0 || v === 35)) need.add(`${D}chips/${a.pic}-shock${f}`); } }
    await Promise.all([...need].map(async (f) => { if (!/image/.test((await fetch(f, { method: "HEAD" })).headers.get("content-type"))) out.push(`no picture ${f}`); }));
    const w = document.createElement("div"), l = document.createElement("p"); w.className = "uc-say"; w.style.cssText = "position:fixed;left:0;top:0"; w.append(l); document.body.append(w);
    for (const t of [...Object.values(SCENE).flatMap((S) => S.lines), ...Object.values(OWN)]) { const rows = t.split(" | "); if (rows.length > 4) out.push(`too many rows: ${t}`); for (const r of rows) { l.innerHTML = "<span></span>"; l.firstChild.textContent = r; if (l.firstChild.offsetWidth > 600) out.push(`too wide: ${r} (${l.firstChild.offsetWidth})`); } }
    w.remove(); return out;
  })); await ctx.close();
  await Promise.all([[1920, 1080, 8], [1366, 1024, 1], [2560, 1080, 3], [844, 390, 8], [820, 1180, 2]].map(async ([w, hh, n]) => {
    const c = await browser.newContext({ viewport: { width: w, height: hh } }); await fast(c); const q = await c.newPage(); watch(q, `scenes ${w}x${hh}`); await q.goto(`${base}/app/?nobrief&nowelcome`); await q.waitForTimeout(800);
    const bad = await q.evaluate(async (n) => {
      const { sceneFor, SCENES } = await import("/js/lib/slopechat.js"), m = document.createElement("div"), bad = []; m.className = "ss"; document.body.dataset.felt = "lk-slope"; document.querySelector("main").replaceChildren(m); const all = Array.from({ length: n }, (_, i) => ({ name: "P" + i, slot: i * 2, color: `--p${i + 1}` })), box = (s) => document.querySelector(s)?.getBoundingClientRect();
      for (const s of SCENES) {
        const look = setInterval(() => { // once everything is in place
          if (+(document.querySelector(".uc-say span:last-of-type")?.style.opacity || 0) < 1) return; const say = box(".uc-say"), ti = box(".uc-ti"), sc = box(".uc-paint"), off = (r) => r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1;
          if (off(say)) bad.push(`${s}: the comment is off the screen`); if (off(sc)) bad.push(`${s}: the scene is off the screen`); if (off(ti)) bad.push(`${s}: the caption is off the screen`); if (say.left < sc.right - 2 && say.right > sc.left + 2 && say.top < sc.bottom - 2 && say.bottom > sc.top + 2) bad.push(`${s}: the comment is over the scene`);
        }, 300), it = sceneFor(all, s), ok = await it.play(m);
        clearInterval(look); if (!ok) bad.push(`${s} did not play`); if (document.querySelector(".uc-host")) bad.push(`${s} left something behind`);
      }
      const seen = new Set(); for (let i = 0; i < 6; i++) { const it = sceneFor(all); seen.add(it.name); it.drop(); } if (seen.size !== 6) bad.push("a scene came round again too soon");
      return [...new Set(bad)];
    }, n); bad.forEach((b) => errors.push(`${w}x${hh} ${b}`)); await c.close();
  }));
  console.log("cut scenes checked");
}
const run = { chat, solo: () => solo("solo", (n) => n !== 2 && n !== 4, 20, true), stuck: () => solo("stuck", (n) => n % 2 === 1, 20, null), party: group, slide, hikes, shapes };
for (const [k, f] of Object.entries(run)) if (!only || only.split(",").includes(k)) await f();
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Uphill Battle: all good");
