// Truth or Sip: The Last Confession. Plays passing the remote and with phones through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/confession.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|shapes] [phones, 2 to 8]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), errors = [];
const check = (ok, what) => { if (!ok && !errors.includes(what)) errors.push(what); };
const browser = await chromium.launch();
const fast = (ctx, k) => ctx.addInitScript((k) => {
  localStorage.setItem("gamesroom:adult", "1"); localStorage.setItem("gamesroom:level:truth-or-sip", "wild");
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
/** The intro film comes on before the first go, and Skip ends it. */
const film = async (p, who) => { const f = p.locator(".film:not(.out)"); await f.waitFor({ timeout: 25_000 }); check(await f.getAttribute("aria-label") === "The Truth or Sip intro film", `${who}: the wrong film`); await f.locator(".film-skip").click(); await f.waitFor({ state: "detached" }); };
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }).catch(() => {}); } };
/** Everything stays on its part of the picture: words inside the board, flags apart, names on their flags, the priest's line between the two ends. */
const fits = async (p, who) => check(...await p.evaluate((who) => {
  const bad = [], one = (s) => document.querySelector(s)?.getBoundingClientRect(), all = (s) => [...document.querySelectorAll(s)].map((e) => [e, e.getBoundingClientRect()]), b = one(".vow-board"); if (!b) return [true, ""];
  const top = one(".nr-top")?.bottom || 0; if (b.top < top - 1) bad.push("the board is under the header");
  for (const [e, r] of all(".vow-in > *")) if (r.top < b.top - 3 || r.bottom > b.bottom + 3 || r.left < b.left - 3 || r.right > b.right + 3) bad.push(`off the board: ${e.textContent.slice(0, 40)}`);
  const f = all(".vow-flag"); f.forEach(([, r], i) => { if (r.left < 0 || r.right > innerWidth) bad.push("a flag is off the screen"); if (i && f[i - 1][1].right > r.left + 6) bad.push("flags touch"); });
  for (const [e, r] of all(".vow-nm span")) { const q = e.parentElement.getBoundingClientRect(); if (r.width > q.width + 1.5) bad.push(`name too wide: ${e.textContent}`); }
  const s = one(".vow-say b"), l = one(".vow-end.l"), t = one(".vow-end.r"); if (s && (one(".vow-say small").left < l.right || s.right > t.left)) bad.push("the priest's line runs into the ends");
  for (const [e, r] of all(".vow-end, .vow-pint")) if (r.left + r.width * (e.matches(".vow-pint") ? .15 : 0) < 0 || r.right > innerWidth || r.bottom > innerHeight) bad.push("cut off at the side");
  return [!bad.length, `${who}: ${[...new Set(bad)].join("; ")}`];
}, who));
const open = async (p) => { await p.goto(`${base}/app/?drinks&nobrief&nowelcome#/truth-or-sip`); await p.locator(".lobby-start").waitFor(); check(!await p.evaluate(() => document.body.dataset.felt), "the lobby should keep its usual look"); };
/** Points and counts agree on every flag. */
const counts = (p) => p.evaluate(() => [...document.querySelectorAll(".vow-flag")].map((f) => [...f.querySelectorAll("b")].map((b) => +b.textContent)));
/** The same, but keep the last ones seen: the flags go away when the winner's film comes on. */
const flags = async (p, last) => { const f = await counts(p); return f.length ? f : last; };

async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 5); const p = await ctx.newPage(); watch(p, "solo");
  await open(p); await shot(p, "lobby", 400); await p.locator(".lobby-start").click(); await p.getByRole("button", { name: "4", exact: true }).click({ timeout: 15_000 }); await film(p, "solo");
  let goes = 0, last = [], lastQ = ""; const qs = new Set(), end = Date.now() + 100_000;
  while (Date.now() < end && !await p.locator(".result").count()) {
    const b = p.locator(".vow-acts button"), n = await b.count(); await fits(p, "solo");
    if (n) {
      const lab = await b.first().textContent().catch(() => ""), q = await p.locator(".vow-q").first().textContent({ timeout: 200 }).catch(() => "");
      if (lab === "Truth") { if (q !== lastQ) { goes++; check(!qs.has(q), `asked twice: ${q}`); } lastQ = q; qs.add(q); // the same one again right away is a press that missed
        await shot(p, "solo-ask", 250); } else if (/believe/.test(lab)) await shot(p, "solo-vote", 250); else { last = await flags(p, last); await shot(p, await p.locator(".vow-big.dodge").count() ? "solo-sip" : "solo-halo", 400); }
      await b.nth(n > 1 && goes % 3 === 0 ? 1 : 0).click({ timeout: 600 }).catch(() => {});
    }
    await p.waitForTimeout(40);
  }
  check(await p.locator(".result").count(), "solo did not finish"); check(goes === 16 && last.flat().reduce((a, b) => a + b, 0) === 16, `four players should have 16 goes, not ${goes} (${JSON.stringify(last)})`); await shot(p, "solo-result", 700); console.log(`solo: ${goes} goes`); await ctx.close();
}

async function group(n) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 5); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?drinks&nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const NAMES = ["Ann", "Bernadette", "Cal", "Dot", "Christopher", "Fran", "Gus", "Maximilian Long"].slice(0, n), phones = [];
  for (const name of NAMES) {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c, 5); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); phones.push(ph);
  }
  await open(tv); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click(); await film(tv, "tv");
  const T = `tv${n}-`, end = Date.now() + 200_000; let goes = 0, votes = 0, last = []; await tv.locator(".vow-flag").nth(n - 1).waitFor({ timeout: 15_000 });
  while (Date.now() < end && !await tv.locator(".result").count()) {
    await fits(tv, `TV of ${n}`);
    if (await tv.locator(".vow-big").count()) { last = await flags(tv, last); await shot(tv, T + (await tv.locator(".vow-big.dodge").count() ? "sip" : "halo"), 500); }
    else if (await tv.locator(".vow-pill").count()) await shot(tv, `${T}ask`, 250); else if (await tv.locator(".vow-q.small").count() && await tv.locator(".vow-vote").count()) await shot(tv, `${T}vote`);
    await Promise.all(phones.map(async (ph, i) => {
      const b = ph.locator(".vow-ph:not(.done) .vow-pb"); if (!await b.count()) return;
      const voting = /Believe/.test(await b.first().textContent().catch(() => "")); await shot(ph, voting ? "phone-vote" : "phone-ask", 200);
      check(await ph.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll(".vow-pb")].every((e) => e.getBoundingClientRect().bottom <= innerHeight)), "the phone buttons are off the screen");
      if (voting) votes++; else goes++;
      await b.nth(voting ? ((goes + i) % 3 === 0 || goes % 4 === 1 ? 1 : 0) : goes % 4 === 3 ? 1 : 0).tap({ timeout: 800 }).catch(() => {});
    }));
    const next = tv.locator(".vow-acts .next"); if (await next.count()) { last = await flags(tv, last); await next.click({ timeout: 500 }).catch(() => {}); }
    await tv.waitForTimeout(30);
  }
  const want = n * (n < 4 ? 5 : n < 6 ? 4 : 3);
  check(await tv.locator(".result").count(), `the party of ${n} did not finish`); check(last.flat().reduce((a, b) => a + b, 0) === want, `the party of ${n} should have ${want} goes: ${JSON.stringify(last)}`); await shot(tv, `${T}result`, 900); console.log(`party of ${n} (${code}): ${goes} goes, ${votes} votes, flags ${JSON.stringify(last)}`);
  await Promise.all([ctx, ...phones.map((p) => p.context())].map((c) => c.close()));
}
async function shapes() {
  await Promise.all([[1280, 720], [1280, 800], [1500, 1000], [1024, 768], [2560, 1080], [844, 390]].map(async ([width, height]) => {
    const small = height < 500, ctx = await browser.newContext(small ? { ...devices["iPhone 13 landscape"], viewport: { width, height } } : { viewport: { width, height } }); await fast(ctx, 5); const p = await ctx.newPage(), who = `${width}x${height}`; watch(p, who);
    await open(p); await p.locator(".lobby-start").click(); await p.getByRole("button", { name: "8", exact: true }).click({ timeout: 15_000 }); await film(p, "shapes");
    await p.locator(".vow-acts button").first().waitFor({ timeout: 15_000 }); await p.waitForTimeout(500); await fits(p, who); await shot(p, who); await ctx.close();
  })); console.log("shapes looked at");
}
if (!only || only === "solo") await solo();
if (!only || only === "shapes") await shapes();
if (!only || only === "party") for (const n of only ? [N] : [2, 8]) await group(n);
await browser.close();
if (errors.length) { console.error("PROBLEMS:\n" + errors.join("\n")); process.exit(1); }
console.log("The Last Confession: all good");
