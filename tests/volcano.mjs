// Craps: Let Him Sleep. Plays solo and parties with phones through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/volcano.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|shapes] [phones, 2 to 8]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); };
const browser = await chromium.launch();
const fast = (ctx, k) => ctx.addInitScript((k) => {
  localStorage.setItem("gamesroom:adult", "1");
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }).catch(() => {}); } };
let films = 0;
/** The intro and the winner's film: looked at once, then skipped. True if one was on. */
const film = async (p, who) => { const b = p.locator(".film:not(.out) .film-skip"); if (!await b.count()) return false; await p.locator(".film:not(.out)").locator("canvas, video").waitFor({ timeout: 5000 }).catch(() => {}); const own = await p.locator(".vs-leaf").count() ? "win" : "intro"; await shot(p, `film-${who}-${own}`, 900); if (await b.count()) { await b.click({ timeout: 800 }).catch(() => {}); films++; } return true; };
/** Anything over the edge, or on top of something it shouldn't cover. */
const fits = async (p, who) => check(...await p.evaluate((who) => {
  if (!document.querySelector("#vs") || document.querySelector("#vs.awake, #vs.hard")) return [true, ""];
  const bad = [], box = (s) => [...document.querySelectorAll(s)].map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width), hit = (a, b, m = 2) => a.left < b.right - m && b.left < a.right - m && a.top < b.bottom - m && b.top < a.bottom - m, name = (e) => `${e.className} ${e.textContent.trim().slice(0, 24)}`;
  const seats = box(".vs-chip"), leaves = box(".vs-leaf"), nuts = box(".vs-nut"), pills = box(".vs-bet:not(.lose):not(.win) s, .vs-sum s"), names = box(".vs-z > b, .vs-z > small");
  for (const [e, r] of [...seats, ...leaves, ...nuts, ...names, ...box(".vs-bet:not(.lose), .vs-foot > *, .vs-ctrl > *, .vs-mutter span")]) if (r.left < -1 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight + 1) bad.push(`out: ${name(e)}`);
  for (const L of [seats, leaves, nuts, pills]) L.forEach(([a, r], i) => L.slice(i + 1).forEach(([b, q]) => hit(r, q) && bad.push(`touching: ${name(a)} / ${name(b)}`)));
  for (const [e, r] of pills) for (const [n, q] of [...names, ...seats]) if (hit(r, q)) bad.push(`${name(e)} is on ${name(n)}`);
  for (const [e, r] of box(".vs-say, .vs-ctrl")) for (const [n, q] of box(".vs-left strong, .vs-right strong")) if (hit(r, q)) bad.push(`${name(e)} is on ${name(n)}`);
  for (const [e] of box(".vs-left span, .vs-right span, .vs-say b")) if (e.scrollWidth > e.clientWidth + 1 && !/Longn/.test(e.textContent)) bad.push(`cut off: ${e.textContent}`);
  if (document.querySelector("#vs").scrollTop) bad.push("the island has scrolled");
  return [!bad.length, `${who}: ${[...new Set(bad)].join("; ")}`];
}, who));

/** What the bets pay is plain craps, whatever they are called. */
async function rules(p) {
  const bad = await p.evaluate(async () => {
    const { settleRoll } = await import("/js/games/table/craps.js"), none = { pass: 0, dp: 0, field: 0, 4: 0, 5: 0, 6: 0, 8: 0, 9: 0, 10: 0 };
    const T = [["7 on the first roll pays Pass", { pass: 50 }, 0, 3, 4, 100, 0], ["11 pays Pass", { pass: 50 }, 0, 5, 6, 100, 0], ["2 loses Pass", { pass: 50 }, 0, 1, 1, 0, 0], ["3 pays Don't Pass", { dp: 50 }, 0, 1, 2, 100, 0], ["12 gives Don't Pass back", { dp: 50 }, 0, 6, 6, 50, 0],
      ["8 becomes the point", { pass: 50 }, 0, 4, 4, 0, 8], ["the point again pays Pass", { pass: 50 }, 8, 5, 3, 100, 0], ["and loses Don't Pass", { dp: 50 }, 8, 5, 3, 0, 0], ["7 loses Pass and the stones, pays Don't Pass", { pass: 50, dp: 25, 6: 60 }, 8, 3, 4, 50, 0],
      ["Field pays even on 9", { field: 20 }, 8, 4, 5, 40, 8], ["Field pays double on 12", { field: 20 }, 8, 6, 6, 60, 8], ["Field loses on 5", { field: 20 }, 8, 4, 1, 0, 8], ["Place 6 pays 7 to 6 and stays", { 6: 60 }, 8, 3, 3, 70, 8], ["Place 4 pays 9 to 5", { 4: 50 }, 8, 3, 1, 90, 8]];
    return T.filter(([, bets, point, a, b, back, next]) => { const r = settleRoll({ ...none, ...bets }, point, a, b); return r.back !== back || r.point !== next || r.sevenOut !== (point > 0 && a + b === 7); }).map((t) => t[0]);
  });
  check(!bad.length, `the rules are wrong: ${bad.join("; ")}`);
}

async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 5); const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/?nowelcome#/craps`); await p.locator(".lobby-start").waitFor(); check(!await p.evaluate(() => document.body.dataset.felt), "the lobby should keep its usual look"); await rules(p);
  await p.getByText("20 rolls").click(); await p.locator(".lobby-start").click(); let rolls = 0, woke = 0, up = false; const end = Date.now() + 55_000, seen = new Set();
  for (let i = 0; i < 300 && !await film(p, "solo"); i++) await p.waitForTimeout(30); check(films > 0, "no intro film"); await p.locator(".vs-ctrl").waitFor({ timeout: 15_000 }); await p.locator('.vs-rk[aria-label="10 chip"]').click();
  while (Date.now() < end && !await p.locator(".result").count()) {
    if (await film(p, "solo")) { await p.waitForTimeout(150); continue; }
    const awake = await p.locator("#vs.awake").count() > 0; if (awake && !up) { woke++; await shot(p, "solo-awake", 90); } up = awake;
    if (await p.locator(".vs-z.on").count()) await shot(p, "solo-point", 60);
    if (await p.locator(".vs-ctrl").count()) {
      const spots = [["pass", "field"], ["pass", "8", "6"], ["dp", "4"], ["field", "9"]][rolls % 4];
      for (const s of spots) if (!await p.locator(`[data-spot="${s}"].locked`).count()) { await p.locator(`[data-spot="${s}"]`).click({ timeout: 600 }).catch(() => {}); if (await p.locator(`[data-spot="${s}"] .vs-bet`).count()) seen.add(s); }
      await fits(p, "solo"); if (rolls === 1) await shot(p, "solo-bets", 60); rolls++; await p.locator(".vs-b.on").click({ timeout: 600 }).catch(() => {});
    } else await fits(p, "solo");
    await p.waitForTimeout(40);
  }
  check(await p.locator(".result").count(), "solo did not finish"); check(seen.size >= 5, `only these bets could be placed: ${[...seen]}`); await shot(p, "solo-result", 700); console.log(`solo: ${rolls} rolls, he woke up ${woke} times`); await ctx.close();
}

async function group(n) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 6); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const NAMES = ["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, n), phones = await Promise.all(NAMES.map(async (name) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c, 6); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); return ph;
  }));
  await tv.goto(`${base}/?nowelcome#/craps`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click();
  const T = `tv${n}-`, end = Date.now() + 75_000, put = phones.map(() => ""); let bets = 0, throws = 0; const before = films; for (let i = 0; i < 300 && !await film(tv, `tv${n}`); i++) await tv.waitForTimeout(30); await tv.locator(".vs-leaf").nth(n - 1).waitFor({ timeout: 15_000 });
  while (Date.now() < end && !await tv.locator(".result").count()) {
    if (await film(tv, `tv${n}`)) { await tv.waitForTimeout(150); continue; }
    await fits(tv, `TV of ${n}`);
    if (await tv.locator("#vs.awake").count()) { await shot(tv, `${T}awake`, 100); await shot(phones[0], "phone-awake"); }
    if (await tv.locator(".vs-bet").count() >= n * 2.5) await shot(tv, `${T}bets`); if (await tv.locator(".vs-bet.win").count()) await shot(tv, `${T}paid`, 60);
    await Promise.all(phones.map(async (ph, i) => {
      if (await ph.locator(".cr-p .cr-pbtn", { hasText: "Throw" }).count()) { await shot(ph, "phone-throw"); throws++; return ph.locator(".cr-p .cr-pbtn.on").tap({ timeout: 700 }).catch(() => {}); }
      if (await ph.locator(".cr-p .cr-line").count()) await shot(ph, "phone-result");
      if (!await ph.locator(".cr-p .cr-prack").count()) return;
      const open = ph.locator(".cr-p .cr-row:not([disabled])"), stones = ph.locator(".cr-p .cr-numsp button"), k = await open.count(); if (!k) return;
      if (await ph.locator(".cr-p .lit").count()) await shot(ph, "phone-point"); put[i] = (+put[i] || 0) + 1;
      if (put[i] % 4) { bets++; await (put[i] % 2 ? open.nth((i + put[i]) % k) : stones.nth(i % 3 ? 3 : i % 6)).tap({ timeout: 700 }).catch(() => {}); await shot(ph, "phone-bets", 150); } // most of them pile onto the 8
      else await ph.locator(".cr-p .cr-pbtn.on").tap({ timeout: 700 }).catch(() => {});
    }));
    await tv.waitForTimeout(25);
  }
  check(await tv.locator(".result").count(), `the party of ${n} did not finish`); check(only !== "party" || films - before === 2, `a party should see two films, not ${films - before}`); await shot(tv, `${T}result`, 900); console.log(`party of ${n} (${code}): ${bets} bets, ${throws} throws`);
  await Promise.all([ctx, ...phones.map((p) => p.context())].map((c) => c.close()));
}
async function shapes() {
  await Promise.all([[1280, 720], [1280, 800], [1024, 768], [2560, 1080], [1920, 1080], [844, 390]].map(async ([width, height]) => {
    const small = height < 500, who = `${width}x${height}`, ctx = await browser.newContext({ viewport: { width, height }, ...(small ? { hasTouch: true, isMobile: true } : {}) }); await fast(ctx, 4); const p = await ctx.newPage(); watch(p, who);
    await p.goto(`${base}/?nowelcome#/craps`); await p.locator(".lobby-start").click(); for (let i = 0; i < 400 && !await film(p, who); i++) await p.waitForTimeout(30); await p.locator(".vs-ctrl").waitFor({ timeout: 25_000 });
    for (const s of ["pass", "dp", "field", "4", "10"]) { await p.locator(`[data-spot="${s}"]`).click({ timeout: 5_000 }); check(await p.locator(`[data-spot="${s}"] .vs-bet`).count() === 1, `${who}: no bet on ${s}`); }
    await fits(p, who); await shot(p, `shape-${who}`, 100); await p.locator(".vs-b.on").click({ timeout: 5_000 }); await p.locator(".vs-right strong", { hasText: "Roll 2 of" }).waitFor({ timeout: 20_000 }); await fits(p, who); await ctx.close();
  })); console.log("shapes looked at");
}
await Promise.all([(!only || only === "solo") && solo(), (!only || only === "party") && group(N), (!only || only === "shapes") && shapes()].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Let Him Sleep: all good");
