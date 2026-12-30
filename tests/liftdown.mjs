// Never Have I Ever: The Lift Down. Plays with the remote and with phones through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/liftdown.mjs http://127.0.0.1:8787 [shots-dir] [solo|local|party|shapes] [phones, 2 to 8]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), errors = [];
const check = (ok, what) => { if (!ok && !errors.includes(what)) errors.push(what); };
const browser = await chromium.launch();
const fast = (ctx, k = 5) => ctx.addInitScript((k) => {
  localStorage.setItem("gamesroom:adult", "1"); localStorage.setItem("gamesroom:level:never-have-i-ever", "wild");
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); p.on("response", (r) => r.status() === 404 && /brand|audio|css|js\//.test(r.url()) && errors.push(`${who}: missing ${r.url()}`)); };
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }).catch(() => {}); } };
/** Words stay on the sign and on their plates, lifts stay apart and off the bottom row, and the line along the bottom stays between its two ends. */
const fits = async (p, who) => check(...await p.evaluate((who) => {
  const bad = [], one = (s) => document.querySelector(s)?.getBoundingClientRect(), all = (s) => [...document.querySelectorAll(s)].map((e) => [e, e.getBoundingClientRect()]), b = one(".ld-sign"), foot = one(".ld-foot"); if (!b) return [true, ""];
  for (const [e, r] of all(".ld-in > *")) if (r.top < b.top - 6 || r.bottom > b.bottom + 9 || r.left < b.left - 3 || r.right > b.right + 3) bad.push(`off the sign: ${e.textContent.slice(0, 60)}`);
  const pl = all(".ld-plate"); pl.forEach(([e, r], i) => {
    if (r.left < 0 || r.right > innerWidth) bad.push("a lift is off the screen"); if (r.bottom > foot.top + 8) bad.push(`a lift is behind the bottom row: ${e.textContent}`); if (i && pl[i - 1][1].right > r.left + 1) bad.push("lifts touch");
    const n = e.firstChild.getBoundingClientRect(), s = e.lastChild.getBoundingClientRect(); if (s.right - n.left > r.width * .86) bad.push(`too wide for its plate: ${e.textContent}`);
  });
  const s = one(".ld-say b"), l = one(".ld-end.l"), t = one(".ld-end.r"); if (s && (s.left < l.left + (l.width * .5) || s.right > t.right - t.width * .2) || s?.width > one(".ld-say").width + 2) bad.push(`the bottom line is too long: ${document.querySelector(".ld-say b").textContent}`);
  for (const e of document.querySelectorAll(".ld-end > *")) if (e.scrollWidth > e.parentElement.clientWidth + 2) bad.push(`too long at the end: ${e.textContent}`);
  return [!bad.length, `${who}: ${[...new Set(bad)].join("; ")}`];
}, who));
const open = async (p) => { await p.goto(`${base}/app/?drinks&nobrief&nowelcome#/never-have-i-ever`); await p.locator(".lobby-start").waitFor(); check(!await p.evaluate(() => document.body.dataset.felt), "the lobby should keep its usual look"); };
/** The intro film after Start: it comes on, and Skip ends it. */
const film = async (p, who) => { const f = p.locator(".film:not(.out)"); await f.waitFor({ timeout: 25_000 }); check(await f.getAttribute("aria-label") === "The Never Have I Ever intro film", `${who}: the wrong film`); await shot(p, `${who}-film`, 900); await f.locator(".film-skip").click(); };
/** The winner's film, before the cashier. */
const won = async (p, who) => { const f = p.locator('.film:not(.out)[aria-label="The winner\'s film"]'); if (!await f.count()) return 0; await shot(p, `${who}-win`, 2500); await f.locator(".film-skip").click({ timeout: 5000 }).catch(() => {}); await f.waitFor({ state: "detached", timeout: 20_000 }).catch(() => {}); return 1; };
const sins = (p) => p.evaluate(() => [...document.querySelectorAll(".ld-plate b")].map((e) => +e.textContent));
const depths = (p) => p.evaluate(() => [...document.querySelectorAll(".ld-car")].map((e) => parseFloat(e.style.getPropertyValue("--y"))));

/** No phones. n = 1: answer for yourself; more: pick out everyone who has. Player 1 always has, player 2 never has. */
async function alone(n) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); const p = await ctx.newPage(), who = n === 1 ? "solo" : `local${n}`; watch(p, who);
  await open(p); await shot(p, "lobby", 400); await p.locator(".lobby-start").click(); await p.getByRole("button", { name: String(n), exact: true }).click({ timeout: 15_000 }); await film(p, who);
  let goes = 0, films = 0, last = [], down = []; const qs = new Set(), end = Date.now() + 90_000;
  while (Date.now() < end && !await p.locator(".result").count()) {
    if (await won(p, who)) { films++; continue; }
    const next = p.locator(".ld-acts button:not(.ld-btn):not(.tg-btn)"), ask = p.locator(".ld-acts :is(.ld-btn, .tg-btn)");
    if (await next.count()) { last = await sins(p); down = await depths(p); await shot(p, `${who}-down`, 700); await fits(p, who); await next.click({ timeout: 600 }).catch(() => {}); }
    else if (await ask.count()) {
      const q = await p.locator(".ld-sign p").textContent({ timeout: 300 }).catch(() => ""); check(!qs.has(q), `asked twice: ${q}`); qs.add(q); goes++; await fits(p, who);
      if (n > 1) { for (let i = 0; i < n; i++) if (i === 0 || (i > 1 && (goes + i) % 3 === 0)) await p.locator(".ld-chip").nth(i).dispatchEvent("click", {}, { timeout: 600 }).catch((e) => errors.push(e.message.split("\n")[0])); }
      await shot(p, `${who}-ask`, 200); await ask.first().click({ timeout: 600 }).catch(() => {}); await p.waitForTimeout(30);
    }
    await p.waitForTimeout(25);
  }
  check(await p.locator(".result").count(), `${who} did not finish`); check(films === 1, `${who}: ${films} winner's films`); check(goes === 15 && last[0] === 15 && (n === 1 || last[1] === 0), `${who}: ${goes} goes, ${last}`); check(down[0] < 650, `${who}: 15 sins is too far down (${down[0]})`);
  await shot(p, `${who}-result`, 700); console.log(`${who}: ${goes} goes, sins ${last}`); await ctx.close();
}
async function group(n) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?drinks&nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bernadette", "Cal", "Dot", "Christopher", "Fran", "Gus", "Maximilian Long"].slice(0, n).map(async (name, i) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c); const ph = await c.newPage(); watch(ph, name); await ph.waitForTimeout(i * 150);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 20_000 }); return ph;
  }));
  await open(tv); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click(); await film(tv, `tv${n}`);
  const T = `tv${n}-`, end = Date.now() + 150_000; let taps = 0, films = 0, last = [], round = 0; await tv.locator(".ld-plate").nth(n - 1).waitFor({ timeout: 15_000 });
  while (Date.now() < end && !await tv.locator(".result").count()) {
    if (await won(tv, `tv${n}`)) { films++; continue; }
    const next = tv.locator(".ld-acts .next");
    if (await next.count()) { last = await sins(tv); round++; if (round === 1) await shot(phones[0], "phone-down"); if (round === 8) await shot(tv, `${T}middle`, 700); if (round === 14) await shot(tv, `${T}late`, 700); await fits(tv, `TV of ${n}`); await next.click({ timeout: 500 }).catch(() => {}); }
    else await fits(tv, `TV of ${n}`);
    if (await tv.locator(".ld-car.in").count()) await shot(tv, `${T}ask`);
    await Promise.all(phones.map(async (ph, i) => {
      const b = ph.locator(".ldp:not(.done) .ldp-b"); if (!await b.count()) return; await shot(ph, "phone-ask", 200);
      check(await ph.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll(".ldp-b")].every((e) => e.getBoundingClientRect().bottom <= innerHeight)), "the phone buttons are off the screen");
      taps++; await b.nth((round * 7 + i * 5 + round * i) % 8 < 2 + i ? 0 : 1).tap({ timeout: 800 }).catch(() => {});
    }));
    await tv.waitForTimeout(25);
  }
  check(await tv.locator(".result").count(), `the party of ${n} did not finish`); check(films === 1, `the party of ${n}: ${films} winner's films`); check(taps >= 15 * n - 2, `the party of ${n} only answered ${taps} times`); await shot(tv, `${T}result`, 900); console.log(`party of ${n} (${code}): ${taps} answers, sins ${last}`);
  await Promise.all([ctx, ...phones.map((p) => p.context())].map((c) => c.close()));
}
async function shapes() {
  await Promise.all([[1280, 720], [1280, 800], [1500, 1000], [1024, 768], [2560, 1080], [844, 390]].map(async ([width, height]) => {
    const small = height < 500, ctx = await browser.newContext(small ? { ...devices["iPhone 13 landscape"], viewport: { width, height } } : { viewport: { width, height } }); await fast(ctx); const p = await ctx.newPage(), who = `${width}x${height}`; watch(p, who);
    await open(p); await p.locator(".lobby-start").click(); await p.getByRole("button", { name: "8", exact: true }).click({ timeout: 15_000 }); await film(p, who);
    await p.locator(".ld-btn").waitFor({ timeout: 15_000 }); await p.locator(".ld-chip").nth(2).click(); await p.waitForTimeout(500); await fits(p, who); await shot(p, who); await ctx.close();
  })); console.log("shapes looked at");
}
const jobs = []; if (!only || only === "solo") jobs.push(alone(1)); if (!only || only === "local") jobs.push(alone(4)); if (!only || only === "shapes") jobs.push(shapes()); await Promise.all(jobs);
if (!only || only === "party") for (const n of only ? [N] : [2, 8]) await group(n);
await browser.close();
if (errors.length) { console.error("PROBLEMS:\n" + errors.join("\n")); process.exit(1); }
console.log("The Lift Down: all good");
