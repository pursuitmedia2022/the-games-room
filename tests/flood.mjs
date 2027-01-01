// Last Orders, Beer Flood: plays solo and a TV with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/flood.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|shapes] [phones, 2 to 8] [phone, "iPhone 13" unless named]
import { createRequire } from "node:module";
import { bank } from "../site/js/data/questions.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), errors = [];
const check = (ok, what) => { if (!ok && !errors.includes(what)) errors.push(what); }, num = (t) => +(t || "").replace(/\D/g, "");
const ANSWER = new Map(["general", "history", "music", "screen"].flatMap((s) => bank(s)).map((q) => [q.q, q.a]));
const browser = await chromium.launch(), K = 4;
/** The intro film plays before the first game after the app opens: is it on, and does Skip end it. */
const film = async (p, name) => { const f = p.locator(".film:not(.out)"); await f.waitFor({ timeout: 25_000 }); check(await f.getAttribute("aria-label") === "The Last Orders intro film", `${name}: the wrong film`); await shot(p, `${name}-film`, 900); await f.locator(".film-skip").click(); await p.locator("#bf").waitFor(); };
/** The winner's film plays before the final scores: note that it came, and skip it. */
const won = async (p, name) => { const f = p.locator('.film[aria-label="The winner\'s film"]:not(.out)'); if (!await f.count()) return false; await shot(p, `${name}-winfilm`, 900); await f.locator(".film-skip").click(); await p.locator(".result").waitFor({ timeout: 10_000 }); return true; };
const fast = (ctx, k = K) => ctx.addInitScript((k) => {
  localStorage.setItem("gamesroom:adult", "1");
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
const state = (p) => p.evaluate(() => {
  const page = document.querySelector(".bf-page"), sign = document.querySelector(".bf-sign")?.getBoundingClientRect(), bar = document.querySelector(".bf-barrel")?.getBoundingClientRect(), bad = [];
  if (sign) {
    for (const e of page?.querySelectorAll(".question, .label, .bf-big, .bf-facts") || []) if (e.scrollHeight > e.clientHeight + parseFloat(getComputedStyle(e).fontSize) * .3 || e.scrollWidth > e.clientWidth + 1) bad.push(`cut off: ${e.textContent.slice(0, 60)}`);
    for (const e of page?.children || []) { const r = e.getBoundingClientRect(); if (r.top < sign.top - 3 || r.bottom > sign.bottom + 3) bad.push(`off the sign: ${e.className} ${e.textContent.slice(0, 50)}`); }
    for (const e of document.querySelectorAll(".bf-mug")) { const r = e.getBoundingClientRect(); if (r.left < -1 || r.right > innerWidth + 1 || r.bottom > bar.top + r.height * .12) bad.push("a tankard is off the screen or under the barrel"); }
    for (const e of document.querySelectorAll(".bf-cell")) { const r = e.firstElementChild?.getBoundingClientRect() || e.getBoundingClientRect(); if (r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) bad.push(`off the barrel: ${e.textContent}`); }
    const say = document.querySelector(".bf-say p"); if (say && say.scrollHeight > 152) bad.push(`Len goes on too long: ${say.textContent}`);
  }
  return { q: document.querySelector(".ask:not(.done) .question")?.textContent, live: !!document.querySelector("button.bf-answer:not(:disabled)"), done: !!document.querySelector(".ask.done"), why: !!document.querySelector(".bf-page.why"), big: document.querySelector(".bf-page .bf-big")?.textContent || "", kick: document.querySelector(".bf-kick")?.textContent || "", next: !!document.querySelector(".bf-next"), over: !!document.querySelector(".result"), scores: [...document.querySelectorAll(".bf-mug b")].map((b) => +b.textContent.replace(/\D/g, "")), low: [...document.querySelectorAll(".bf-mug")].map((m) => m.style.getPropertyValue("--beer")), wet: document.querySelectorAll(".bf-stool.under").length, bad };
});

async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/app/?drinks&nobrief&nowelcome#/last-orders`); await p.locator(".lobby-start").waitFor(); await shot(p, "solo-lobby", 400); await p.locator(".lobby-start").click(); await film(p, "solo"); await shot(p, "solo-start", 600);
  let last = "", asked = 0, wrong = 0, wet = 0; const end = Date.now() + 160_000;
  while (Date.now() < end) {
    if (await won(p, "solo")) break; const s = await state(p); if (s.over) break; s.bad.forEach((b) => check(false, `solo: ${b}`)); wet = Math.max(wet, s.wet);
    if (s.live && s.q !== last) {
      last = s.q; asked++; const a = ANSWER.get(s.q); check(a, `unknown question: ${s.q}`); if (asked === 2) await shot(p, "solo-question", 300);
      const opts = await p.locator(".bf-answer .label").allTextContents(), miss = asked % 4 === 0 || (asked > 8 && asked < 12), pick = miss ? opts.findIndex((o) => o !== a) : opts.indexOf(a); if (miss) wrong++;
      if (asked % 2) await p.locator(".bf-answer").nth(pick).click(); else await p.keyboard.press(String(pick + 1)); await p.locator(".ask.done, .why").first().waitFor({ timeout: 4000 }); if (miss) await shot(p, "solo-wrong", 330); else await shot(p, "solo-right", 330);
    } else if (/^Last orders/.test(s.kick)) await shot(p, "solo-final", 500);
    else if (s.next) { if (s.why) await shot(p, "solo-facts", 150); await p.keyboard.press("Enter"); }
    await p.waitForTimeout(40);
  }
  check((await state(p)).over, "solo did not finish"); check(asked === 20, `solo asked ${asked} questions`); check(wet > 0, "solo never went under"); await shot(p, "solo-result", 900);
  const score = num(await p.locator(".big-score, .es-score, .cs-score").first().textContent().catch(() => "")); console.log(`solo: ${asked} questions, ${wrong} wrong, ${score} points`); await ctx.close();
}

/** The first phone is always right, the last never answers, the others get some wrong. */
async function group() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 6); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?drinks&nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name) => {
    const c = await browser.newContext({ ...devices[process.argv[6] || "iPhone 13"] }); await fast(c); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph;
  }));
  await tv.goto(`${base}/app/?drinks&nobrief&nowelcome#/last-orders`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click(); await film(tv, `tv${N}`);
  let asked = 0, last = "", wet = 0, sipped = 0, film2 = false; const T = `tv${N}-`, saw = new Set(), end = Date.now() + 280_000; await shot(tv, T + "start", 500);
  while (Date.now() < end) {
    if (await won(tv, `tv${N}`)) { film2 = true; break; } const s = await state(tv); if (s.over) break; s.bad.forEach((b) => check(false, `TV of ${N}: ${b}`)); wet = Math.max(wet, s.wet); sipped = Math.max(sipped, ...s.low.map(Number));
    if (s.q && s.q !== last) { last = s.q; asked++; if (asked === 1) await shot(tv, T + "first", 200); if (asked === 9) await shot(tv, T + "question", 200); if (asked === 18) await shot(tv, T + "late", 200); }
    if (s.done && asked === 4) await shot(tv, T + "reveal", 330); if (s.done && asked === 13) await shot(tv, T + "reveal2", 330); if (s.why && asked === 6) await shot(tv, T + "facts", 200); if (/^Round 3/.test(s.kick)) await shot(tv, T + "round", 400); if (/^Last orders/.test(s.kick)) await shot(tv, T + "final", 450);
    if (s.next && !/^Last/.test(s.kick)) await tv.locator(".bf-next").click({ timeout: 800 }).catch(() => {});
    await Promise.all(phones.map(async (ph, i) => {
      const f = await ph.evaluate(() => ({ q: document.querySelector(".bfp.ask .question")?.textContent, open: !!document.querySelector(".bfp-answers:not(.locked)"), page: document.querySelector(".bfp:not(.ask) .bf-big")?.textContent || "", opts: [...document.querySelectorAll(".bfp-answer span:last-child")].map((x) => x.textContent),
        bad: document.querySelector(".bfp") && (document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll(".bfp-answer span:last-child, .bfp .question, .bfp .bf-big")].some((e) => e.scrollHeight > e.clientHeight + parseFloat(getComputedStyle(e).fontSize) * .3 || e.scrollWidth > e.clientWidth + 1)) })).catch(() => null); if (!f) return;
      check(!f.bad, `phone: does not fit: ${f.q || f.page} ${f.opts}`); if (f.page) { const k = /^\+/.test(f.page) ? "right" : f.page === "Take a sip" ? "sip" : /^Too slow/.test(f.page) ? "slow" : "wait"; saw.add(k); await shot(ph, `phone-${k}`, 250); }
      if (!f.open || !f.q) return; if (i === 1) await shot(ph, "phone-question", 60); if (i === N - 1 && N > 1) return;
      const a = ANSWER.get(f.q), pick = i === 0 || (asked + i) % (i % 4 + 3) > 0 ? f.opts.indexOf(a) : f.opts.findIndex((o) => o !== a); await ph.locator(".bfp-answer").nth(pick).tap({ timeout: 900 }).catch(() => {});
    }));
    await tv.waitForTimeout(30);
  }
  check((await state(tv)).over, "party did not finish"); check(film2, "no winner's film"); check(asked === 20, `party asked ${asked} questions`); await shot(tv, T + "result", 1200);
  const done = await Promise.all(phones.map((ph) => ph.locator(".big-score").textContent({ timeout: 8000 }).then(num).catch(() => -1))); check(!done.includes(-1), "a phone has no final score"); await shot(phones[0], "phone-result", 300);
  check(done[N - 1] === 0, `the player who never answered scored ${done[N - 1]}`); check(done[0] === Math.max(...done) && done[0] >= 300, `the player who was always right did not win: ${done}`); check(wet > 0, "nobody went under"); check(sipped > 30, "no tankard went down"); for (const k of ["right", "sip", "slow", "wait"]) if (N > 2 || k !== "sip") check(saw.has(k), `no phone showed "${k}"`);
  console.log(`party of ${N} (${code}): ${asked} questions, scores ${done.join(", ")}; pages ${[...saw]}`);
}

/** The first question at other screen shapes. */
async function shapes() {
  await Promise.all([[1280, 720], [1024, 768], [1366, 1024], [2560, 1080], [3840, 1080], [1180, 820], [844, 390]].map(async ([w, hh]) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: hh }, ...(hh < 500 ? { hasTouch: true, isMobile: true } : {}) }); await fast(ctx); const p = await ctx.newPage(); watch(p, `${w}x${hh}`);
    await p.goto(`${base}/app/?drinks&nobrief&nowelcome#/last-orders`); await p.locator(".lobby-start").waitFor(); await p.locator(".lobby-start").click(); await film(p, `${w}x${hh}`); await p.locator("button.bf-answer").first().waitFor({ timeout: 20_000 }); await shot(p, `shape-${w}x${hh}`, 150);
    (await state(p)).bad.forEach((b) => check(false, `${w}x${hh}: ${b}`)); await ctx.close();
  }));
  console.log("shapes done");
}
if (!only || only === "solo") await solo(); if (!only || only === "party") await group(); if (!only || only === "shapes") await shapes();
await browser.close(); if (errors.length) { console.log("PROBLEMS\n" + errors.slice(0, 40).join("\n")); process.exit(1); } console.log("all good");
