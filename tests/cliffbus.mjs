// Ride the Bus: Cliffhanger. Plays solo and parties with phones through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/cliffbus.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|shapes] [phones, 2 to 8]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); }, num = (t) => +(t || "").replace(/\D/g, "");
const browser = await chromium.launch();
const fast = (ctx, k) => ctx.addInitScript((k) => {
  localStorage.setItem("gamesroom:adult", "1");
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
/** The cards are random, so the page asks window.rig(player, step) whether a guess was right, when a test sets it. */
const rig = (p) => p.route("**/games/table/ride-the-bus.js*", async (route) => { const r = await route.fetch(), t = await r.text(); await route.fulfill({ response: r, body: t.replace("const ok = !!res.get(p.id) && st.ok(res.get(p.id), dealt);\n        if (ok) p.score", "const ok = window.rig ? window.rig(p, s, bus) : !!res.get(p.id) && st.ok(res.get(p.id), dealt);\n        if (ok) p.score") }); });
const taken = new Set(), shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
/** The intro film plays once the game has started. See that it does, then skip it. */
const film = async (p, name, phone) => { const f = p.locator(".film"); if (!await f.waitFor({ timeout: 20_000 }).then(() => 1, () => 0)) return check(false, "no intro film"); if (name) await shot(p, name, 1200); if (phone) check(/tour bus is here/.test(await phone.locator("body").innerText()), "phones should say the film is on"); await p.locator(".film-skip").click({ timeout: 5000 }).catch(() => {}); await f.waitFor({ state: "detached", timeout: 20_000 }); };
/** Anything over the edge, behind the luggage, on top of something else, or cut off. */
const fits = async (p, who) => check(...await p.evaluate((who) => {
  const box = (s) => [...document.querySelectorAll(s)].filter((e) => getComputedStyle(e).visibility !== "hidden" && !(e.matches(".bs-card") && e.getAnimations().length)).map((e) => [e, e.getBoundingClientRect()]), bad = [], k = document.querySelector("#bs").getBoundingClientRect().width / 1600;
  const trunk = document.querySelector(".bs-trunk").getBoundingClientRect(), lug = document.querySelector(".bs-luggage").getBoundingClientRect(), top = document.querySelector(".topbar").getBoundingClientRect().bottom;
  for (const [e, r] of box(".bs-rider .bs-chip, .bs-tag, .bs-card, .bs-case")) if (r.left < 0 || r.right > innerWidth || r.top < top - 4 || r.bottom > innerHeight + 1) bad.push(`${e.className} ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
  for (const [e, r] of box(".bs-tag")) if (r.bottom > lug.top + 26 * k) bad.push(`a tag is behind the luggage: ${Math.round((r.bottom - lug.top) / k)}`);
  for (const [e, r] of box(".bs-q, .bs-acts button")) if (r.left < trunk.left - 1 || r.right > trunk.right + 1 || r.top < trunk.top - 3 || r.bottom > trunk.bottom + 3) bad.push(`off the trunk: ${e.textContent}`);
  const tags = box(".bs-rider .bs-chip"), seats = [...document.querySelectorAll(".bs-rider:not(.off)")].map((e) => e.style.left); if (new Set(seats).size < seats.length) bad.push("two players on one seat");
  const low = Math.max(...box(".bs-card").map(([, r]) => r.bottom)), hat = Math.min(...tags.map(([, r]) => r.top)); if (low > hat + 2) bad.push(`the cards are over the players by ${Math.round((low - hat) / k)}`);
  return [!bad.length, `${who}: ${[...new Set(bad)].join("; ")}`];
}, who));

async function solo(win) {
  const w = win ? "solo-win" : "solo", ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 3); const p = await ctx.newPage(); watch(p, w); await rig(p);
  await p.addInitScript((win) => { window.rig = (q, s) => (win ? s !== 1 : s === 0); }, win);
  await p.goto(`${base}/app/?drinks&nobrief&nowelcome#/ride-the-bus`); await p.locator(".lobby-start").waitFor(); check(await p.evaluate(() => document.body.dataset.felt) === "lk-bus", "the lobby lost its usual look"); await p.locator(".lobby-start").click(); await film(p, `${w}-film`);
  for (let r = 0; r < 4; r++) for (let s = 0; s < 4; s++) {
    await p.locator(".bs-acts .tg-btn").first().waitFor(); if (!r) { await shot(p, `${w}-${s}`, s ? 350 : 2300); await fits(p, `${w} ${s}`); }
    if (s % 2) { await p.keyboard.press("ArrowRight"); await p.keyboard.press("Enter"); } else await p.locator(".bs-acts .tg-btn").last().click();
    await p.locator(".bs-acts .btn-row button").waitFor({ timeout: 9000 }); if (r === 0) await shot(p, `${w}-${s}-told`); await fits(p, `${w} told ${s}`); await p.locator(".bs-acts .btn-row button").click();
  }
  let ride = false, film2 = false; const end = Date.now() + 70_000; // whoever is last rides the bus: the player with buttons, or a computer player who guesses by itself
  while (Date.now() < end && !await p.locator(".result").count()) {
    if (!ride && await p.locator(".bs-rider.off").count() === 3) { ride = true; await shot(p, `${w}-ride`, 350); }
    if (await p.locator(".film:not(.out)").count()) { film2 = true; await p.locator(".film-skip").click({ timeout: 900 }).catch(() => {}); }
    else await p.locator(".bs-acts button").first().click({ timeout: 300 }).catch(() => {});
    await p.waitForTimeout(80);
  }
  check(ride, `${w}: nobody rode the bus`); check(film2, `${w}: no winner's film`);
  await p.locator(".result").waitFor({ timeout: 9000 }); check(await p.locator(".result .scoreboard:not(.hiscores) tr").count() === 4, `${w}: there should be four players on the end page`); await ctx.close(); console.log(w);
}
async function group(n, saved) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 5); const tv = await ctx.newPage(); watch(tv, "TV"); await rig(tv);
  await tv.addInitScript((saved) => { const ids = []; window.rig = (p, s, bus) => { if (!ids.includes(p)) ids.push(p); return bus ? saved || s < bus.t - 1 : (ids.indexOf(p) * 7 + s * 3) % 8 > ids.indexOf(p); }; }, saved);
  await tv.goto(`${base}/app/?drinks&nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, n).map(async (name) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c, 5); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph;
  }));
  await tv.goto(`${base}/app/?drinks&nobrief&nowelcome#/ride-the-bus`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click(); await film(tv, `tv${n}-film`, phones[0]); await tv.locator(".bs-rider").nth(n - 1).waitFor({ state: "attached" }); await tv.waitForTimeout(2300);
  const T = `tv${n}${saved ? "s" : ""}-`; await shot(tv, `${T}start`); await fits(tv, `TV of ${n}`);
  const end = Date.now() + 100_000; let told = 0, alone = false, gone = false, parachute = false;
  while (Date.now() < end && !await tv.locator(".result").count()) {
    if (await tv.locator(".film:not(.out)").count()) { parachute = true; await film(tv, `${T}parachute`); }
    if (!gone && await tv.locator(".bs-bus.gone").count()) { gone = true; await shot(tv, `${T}falling`, 60); await tv.locator(".bs-puff").waitFor({ state: "attached", timeout: 3000 }).catch(() => {}); await shot(tv, `${T}dust`, 330); }
    if (!alone && await tv.locator(".bs-rider.off").count() === n - 1) { alone = true; await shot(tv, `${T}alone`, 350); }
    if (await tv.locator(".bs-acts .btn-row button").count()) { told++; if (n < 5) await tv.waitForTimeout(250); await fits(tv, `TV of ${n}, card ${told}`); if (told === 2 || told === 7 || told === 18) await shot(tv, `${T}told${told}`); await tv.locator(".bs-acts .btn-row button").click({ timeout: 1500 }).catch(() => {}); }
    await Promise.all(phones.map(async (ph, i) => {
      const z = ph.locator(".pk-zone:not(.picked)"), c = await z.count(); if (!c || await ph.locator(".pk-zone.picked").count()) return;
      if (i === 0) await shot(ph, `phone-${c === 4 ? "suit" : await z.first().getAttribute("data-id")}`, 120);
      await z.nth(i % c).tap({ timeout: 1000 }).catch(() => {});
      if (i === 1 && told === 1) await shot(tv, `${T}answering`);
    }));
    await tv.waitForTimeout(30);
  }
  check(await tv.locator(".result").count(), `the party of ${n} did not finish`); check(alone && gone, `the party of ${n} had no last ride`); check(parachute, `the party of ${n} had no winner's film`); await shot(phones[0], "phone-end", 2500); console.log(`party of ${n}: ${told} cards`);
  await Promise.all([ctx, ...phones.map((p) => p.context())].map((c) => c.close()));
}
async function shapes() {
  await Promise.all([[1280, 720], [1280, 800], [1024, 768], [2560, 1080], [1920, 1080], [844, 390]].map(async ([width, height]) => {
    const small = Math.min(width, height) < 500, ctx = await browser.newContext({ viewport: { width, height }, ...(small ? { hasTouch: true, isMobile: true } : {}) }); await fast(ctx, 3); const p = await ctx.newPage(); watch(p, `${width}x${height}`);
    await p.goto(`${base}/app/?drinks&nobrief&nowelcome#/ride-the-bus`); await p.locator(".lobby-start").click(); await film(p); await p.locator(".bs-acts .tg-btn, .bt-foot .tg-btn").first().waitFor(); await p.waitForTimeout(2300);
    if (await p.locator("#bs").count()) await fits(p, `${width}x${height}`); else check(small, `${width}x${height}: no cliff`); await shot(p, `shape-${width}x${height}`); await ctx.close();
  })); console.log("shapes looked at");
}
if (!only || only === "solo") await Promise.all([solo(false), solo(true)]);
if (!only || only === "shapes") await shapes();
if (!only || only === "party") { await group(N, false); if (N !== 3) await group(3, true); }
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Ride the Bus: all good");
