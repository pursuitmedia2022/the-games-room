// Most Likely To: The Daily Disgrace. Plays it with no phones and as a party through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/disgrace.mjs http://127.0.0.1:8787 [shots-dir] [data|solo|party|shapes] [phones, 3 to 8] [level]
import { createRequire } from "node:module";
import { LIKELY, printed } from "../site/js/data/disgrace.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), level = process.argv[6] || "mild", errors = [];
const check = (ok, what) => { if (!ok && !errors.includes(what)) errors.push(what); };
/* every story has its four parts and reads right for one person and for a tie */
const all = Object.values(LIKELY).flat();
for (const s of all) for (const who of [["Ann"], ["Ann", "Gus"]]) { const p = printed(s, who); for (const k of ["what", "head", "sub", "body"]) check(p[k] && !/[[\]{}|~]/.test(p[k]), `story "${s.what}": bad ${k}`); check(p.head.length < 64, `story "${s.what}": headline too long`); }
check(new Set(all.map((s) => s.what)).size === all.length, "a question is in twice"); console.log(`stories: ${Object.entries(LIKELY).map(([k, v]) => `${v.length} ${k}`).join(", ")}`);
const browser = await chromium.launch();
const fast = (ctx, k) => ctx.addInitScript(([k, level]) => {
  localStorage.setItem("gamesroom:adult", "1"); localStorage.setItem("gamesroom:level:most-likely-to", level);
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, [k, level]);
const watch = (p, who) => { p.on("pageerror", (e) => check(false, `${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && check(false, `${who}: ${m.text()}`)); };
const taken = new Set(), shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }).catch(() => {}); } };
/** Nothing cut off, over the edge or under the bottom row. */
const fits = async (p, who) => { for (const b of await p.evaluate(() => {
  const bad = [], bot = document.querySelector(".dg-band")?.getBoundingClientRect(); if (!bot) return bad;
  for (const e of document.querySelectorAll(".dg-page, .dg-name, .dg-chip, .dg-editor, .dg-quote, .dg-side:not(:empty), .dg-mini")) { const r = e.getBoundingClientRect(); if (!r.width || e.getAnimations().length) continue; if (r.left < -1 || r.right > innerWidth + 1 || r.top < 30 || r.bottom > bot.top + 1) bad.push(`out: ${e.className} ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`); }
  for (const e of document.querySelectorAll(".dg-page h1, .dg-ask, .dg-story, .dg-side div, .dg-mini h2, .dg-say b")) if (e.offsetWidth && (e.scrollHeight > e.clientHeight + 4 || e.scrollWidth > e.clientWidth + 2) && !/Longn/.test(e.textContent)) bad.push(`cut off: ${e.className || e.tagName} "${e.textContent.slice(0, 60)}" ${e.scrollHeight}/${e.clientHeight}`);
  return bad;
})) check(false, `${who}: ${b}`); };
/** The intro film plays once the game has started. Skip it, or see that it plays. */
const film = async (p, name, phone) => { const f = p.locator(".film"); if (!await f.waitFor({ timeout: 20_000 }).then(() => 1, () => 0)) return check(false, "no intro film"); await shot(p, name, 1200); if (phone) check(/slow news day/.test(await phone.locator("body").innerText()), "phones should say the film is on"); await p.locator(".film-skip").click({ timeout: 5000 }).catch(() => {}); await f.waitFor({ state: "detached", timeout: 20_000 }); };
/** The winner's film, before the cashier page. */
const won = async (p, name) => { const f = p.locator(".film:not(.out)"); if (!await f.count()) return 0; await shot(p, name, 2500); await p.locator(".film-skip").click({ timeout: 5000 }).catch(() => {}); await f.waitFor({ state: "detached", timeout: 20_000 }).catch(() => {}); return 1; };
const next = async (tv) => { const b = tv.locator(".dg-acts .btn"); if (await b.count()) { await b.first().click({ timeout: 900 }).catch(() => {}); return true; } return false; };

async function solo(width = 1600, height = 900, whole = true) {
  const w = `${width}x${height}`, small = height < 500, ctx = await browser.newContext({ viewport: { width, height }, ...(small ? { hasTouch: true, isMobile: true } : {}) }); await fast(ctx, whole ? 6 : 4); const p = await ctx.newPage(); watch(p, w);
  await p.goto(`${base}/app/?drinks&nobrief&nowelcome#/most-likely-to`); await p.locator(".lobby-start").waitFor(); check(!await p.evaluate(() => document.body.dataset.felt), "the lobby should keep its usual look"); if (whole) await shot(p, "lobby", 500); await p.locator(".lobby-start").click();
  await p.locator(".tg-actions button", { hasText: /^4$/ }).click({ timeout: 20_000 }); await film(p, "film"); let pages = 0, films = 0; const end = Date.now() + 90_000;
  while (Date.now() < end && !await p.locator(".result").count()) {
    if (await won(p, "film-win")) { films++; continue; }
    const pick = p.locator(".dg-p:not(:disabled)"); if (await pick.count()) { await fits(p, w); await shot(p, `${w}-pick`, 150); await pick.nth(pages % 4).click({ timeout: 900 }).catch(() => {}); }
    if (await p.locator(".dg-acts .btn").count()) { await p.waitForTimeout(350); await fits(p, w); await shot(p, `${w}-${await p.locator(".dg-wall").count() ? "wall" : "page"}`, 700); if (!await p.locator(".dg-wall").count()) { pages++; if (!whole) break; } await next(p); }
    await p.waitForTimeout(40);
  }
  if (whole) { check(await p.locator(".result").count(), "no phones: did not finish"); check(pages === 12, `no phones: ${pages} front pages`); check(films === 1, `no phones: ${films} winner's films`); } console.log(`${w}: ${pages} pages`); await ctx.close();
}
async function group(n) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 5); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?drinks&nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const NAMES = ["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, n), phones = await Promise.all(NAMES.map(async (name) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c, 5); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); return ph;
  }));
  await tv.goto(`${base}/app/?drinks&nobrief&nowelcome#/most-likely-to`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click(); await film(tv, `tv${n}-film`, phones[0]); await tv.locator(".dg-page").waitFor({ timeout: 20_000 });
  const T = `tv${n}-`, end = Date.now() + 150_000; let pages = 0, votes = 0, films = 0; const voted = new Set(); check(await tv.locator(".dg-p").count() === n, `the belt should hold ${n}`);
  while (Date.now() < end && !await tv.locator(".result").count()) {
    if (await won(tv, T + "film-win")) { films++; continue; }
    if (await tv.locator(".dg-acts .btn").count()) {
      const wall = await tv.locator(".dg-wall").count(); await tv.waitForTimeout(400); await fits(tv, `TV of ${n}`); const many = await tv.locator(".dg-page .dg-face").count();
      await shot(tv, T + (wall ? "wall" : many > 1 ? "tie" + many : "page" + (pages < 3 ? pages : "")), 600); if (!wall) { pages++; voted.clear(); } await shot(phones[0], "phone-after"); await next(tv); continue;
    }
    if (await tv.locator(".rolling").count()) { await shot(tv, T + "rolling", 60); await shot(phones[1], "phone-rolling"); }
    const at = pages; await Promise.all(phones.map(async (ph, i) => { const f = ph.locator("#pad .pk-face"); if (await f.count() !== n || voted.has(i)) return; if (i === 0) await shot(ph, "phone-vote", 200);
      if (i === n - 1) { if (await tv.locator(".dg-in").count() < n - 1) return; await fits(tv, `TV of ${n}`); await shot(tv, T + "vote"); }
      const who = at % 4 === 3 ? i % 2 : at % 4 === 2 ? i % 3 : i < n * .6 ? at % n : (at + 1) % n; voted.add(i); await f.nth(who).tap({ timeout: 900 }).then(() => votes++, () => voted.delete(i)); }));
    await tv.waitForTimeout(40);
  }
  check(await tv.locator(".result").count(), `the party of ${n} did not finish`); check(pages === 12, `party: ${pages} front pages`); check(films === 1, `party: ${films} winner's films`); await shot(tv, T + "result", 900); await shot(phones[0], "phone-end"); console.log(`party of ${n}: ${pages} pages, ${votes} votes`);
  await Promise.all([ctx, ...phones.map((p) => p.context())].map((c) => c.close()));
}
if (only === "solo" || !only) await solo();
if (only === "shapes" || !only) await Promise.all([[1280, 720], [1024, 768], [2560, 1080], [1280, 800], [844, 390]].map(([w, h]) => solo(w, h, false)));
if (only === "party" || !only) await group(N);
await browser.close();
if (errors.length) { console.log("FAILED\n" + errors.join("\n")); process.exit(1); } console.log("ok");
