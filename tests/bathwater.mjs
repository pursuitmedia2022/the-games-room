// Kings Cup: The King's Bathwater. Plays it pass-the-remote and with phones through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/bathwater.mjs http://127.0.0.1:8787 [shots-dir] [local|party|shapes] [phones, 2 to 8]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); }, num = (t) => +(t || "").replace(/\D/g, "");
const browser = await chromium.launch();
const fast = (ctx, k) => ctx.addInitScript((k) => {
  localStorage.setItem("gamesroom:adult", "1");
  const st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
/** The cards are random, so a test says which ranks come out, first to last. */
const rig = (p, ranks) => p.route("**/games/table/kings-cup.js*", async (route) => {
  const r = await route.fetch(), t = await r.text(), was = "const cards = deck();"; check(t.includes(was), "the test can no longer choose the cards");
  await route.fulfill({ response: r, body: t.replace(was, `${was} for (const r of ${JSON.stringify(ranks)}.slice().reverse()) cards.push(...cards.splice(cards.findIndex((c) => c.r === r), 1));`) });
});
const taken = new Set(), shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
/** Anything over the edge, on top of something else, or cut off. */
const landed = (p) => p.waitForFunction(() => !document.querySelector(".kb-big")?.getAnimations().length, null, { timeout: 8000 }); // the card is still flying on a slow computer
const fits = async (p, who) => { await landed(p); check(...await p.evaluate((who) => {
  const bad = [], k = document.querySelector("#kb").getBoundingClientRect().width / 1600, box = (s) => [...document.querySelectorAll(s)].map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width);
  const top = document.querySelector(".topbar").getBoundingClientRect().bottom, seats = box(".kb-little"), foot = Math.min(...box(".kb-chip").filter(([, r]) => r.right > innerWidth / 2 + 400 * k).map(([, r]) => r.top - r.height * .3), 9999); // .3: a tall hat
  for (const [e, r] of box(".kb-side > *, .kb-acts button, .kb-pips, .kb-left, .kb-seat > :not(.kb-halo)")) if (r.left < 0 || r.right > innerWidth || r.top < top - 4 || r.bottom > innerHeight + 1) bad.push(`${e.className || e.tagName} is off the edge ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
  const left = document.querySelector(".kb-left").getBoundingClientRect(), head = document.querySelector(".kb-side").firstChild.getBoundingClientRect(); if (head.top < top - 4) bad.push("the panel is behind the header"); if (left.bottom > foot) bad.push(`the panel runs into the players by ${Math.round((left.bottom - foot) / k)}`);
  const part = box(".kb-side > *, .kb-acts button, .kb-pips, .kb-left"); part.forEach(([e, r], i) => { const n = part[i + 1]; if (n && r.bottom > n[1].top + 5 * k) bad.push(`${e.className || e.tagName} is over ${n[0].className || n[0].tagName} by ${Math.round((r.bottom - n[1].top) / k)}`); });
  seats.forEach(([, a], i) => seats.slice(i + 1).forEach(([, b]) => { if (Math.abs(a.left - b.left) > 9 && a.left < b.right && b.left < a.right) bad.push("two baths overlap"); }));
  return [!bad.length, `${who}: ${[...new Set(bad)].join("; ")}`];
}, who)); };

/** The intro film plays once the game has started, and the winner's before the scores. See that it plays, then skip it. said: what the phones say meanwhile. */
const film = async (p, name, phone, said = /dropped the punch/) => { const f = p.locator(".film"); if (!await f.waitFor({ timeout: 20_000 }).then(() => 1, () => 0)) return check(false, `${name}: no film`); await shot(p, name, 1200); if (phone) check(said.test(await phone.locator("body").innerText()), "phones should say the film is on"); await p.locator(".film-skip").click({ timeout: 5000 }).catch(() => {}); await f.waitFor({ state: "detached", timeout: 20_000 }); };

async function local() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 3); const p = await ctx.newPage(); watch(p, "local"); const ranks = [10, 13, 8, 13, 9, 13, 12, 13]; await rig(p, ranks);
  await p.goto(`${base}/app/?drinks&nobrief&nowelcome#/kings-cup`); await p.locator(".lobby-start").waitFor(); check(await p.evaluate(() => document.body.dataset.felt) === "lk-kings", "the lobby lost its usual look"); await p.locator(".lobby-start").click();
  await p.locator("#kb, .tg-actions button, .btn-row button, .tg-count button").first().waitFor(); if (!await p.locator("#kb").count()) { await shot(p, "local-howmany"); await p.getByRole("button", { name: /^3/ }).first().click(); } await film(p, "local-film");
  let kings = 0;
  for (let i = 0; i < ranks.length; i++) {
    await p.locator(".kb-acts .tg-btn").waitFor(); if (i < 2) await p.waitForTimeout(500); await shot(p, `local-${i}-turn`); await fits(p, `turn ${i}`); check(await p.locator(".kb-seat.on").count() === 1, "nobody's bath is lit");
    await p.locator(".kb-acts .tg-btn").click(); if (i === 0) await shot(p, "local-flying", 70); if (ranks[i] === 13) { kings++; await p.locator(".kb-stream").waitFor({ state: "attached" }); if (kings === 1) await shot(p, "local-pour", 260); }
    await p.locator(".kb-acts .btn-row button").waitFor({ timeout: 9000 }); check(await p.locator(".kb-pip:not(.empty)").count() === kings, `${kings} Kings are not shown`); await fits(p, `card ${i}`); await shot(p, `local-${i}-told`, 700);
    await p.locator(".kb-acts .btn-row button").click();
  }
  await p.locator(".kb-stage.drained").waitFor(); await shot(p, "local-drinking", 900); await p.locator(".kb-guest .full").waitFor(); await shot(p, "local-drunk", 500);
  await film(p, "local-win"); await p.locator(".result").waitFor({ timeout: 9000 }); await ctx.close(); console.log("local");
}
async function group(n) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 4); const tv = await ctx.newPage(); watch(tv, "TV"); await rig(tv, [1, 11, 13, 10, 13, 8, 13, 9, 13]);
  await tv.goto(`${base}/app/?drinks&nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, n).map(async (name) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c, 4); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph;
  }));
  await tv.goto(`${base}/app/?drinks&nobrief&nowelcome#/kings-cup`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click(); await film(tv, `tv${n}-film`, phones[0]); await tv.locator(".kb-seat").nth(n - 1).waitFor({ state: "attached" });
  const end = Date.now() + 80_000; let draws = 0;
  while (Date.now() < end && !await tv.locator(".film, .result").count()) {
    for (const [i, ph] of phones.entries()) if (await ph.locator(".pk-kcard:not(.pulled)").count() && !await ph.locator(".pk-kcard.pulled").count()) {
      await ph.waitForTimeout(300); await shot(ph, draws > 5 ? "phone-ring-later" : "phone-ring"); await shot(tv, `tv${n}-turn${draws}`); await fits(tv, `TV of ${n}, turn ${draws}`);
      await ph.locator(".pk-kcard").first().tap({ timeout: 1500, force: true }).catch(() => {}); draws++; await ph.locator(".pk-reveal").waitFor({ timeout: 4000 }).catch(() => check(false, `phone ${i} never showed its card`)); await shot(ph, "phone-card", 300);
      await tv.locator(".kb-acts .btn-row button").waitFor({ timeout: 5000 }).catch(() => {}); await fits(tv, `TV of ${n}, card ${draws}`); await shot(tv, `tv${n}-card${draws}`, 400);
    }
    await tv.locator(".kb-acts .btn-row button").click({ timeout: 300 }).catch(() => {});
  }
  await film(tv, `tv${n}-win`, phones[0], /giving away his crown/); await tv.locator(".result").waitFor({ timeout: 9000 }).catch(() => {}); check(await tv.locator(".result").count(), `the party of ${n} did not finish`); check(draws === 9, `${draws} cards were drawn, not 9`); await shot(tv, `tv${n}-end`, 900); await shot(phones[0], "phone-end"); console.log(`party of ${n}: ${draws} cards`);
  await Promise.all([ctx, ...phones.map((p) => p.context())].map((c) => c.close()));
}
async function shapes() {
  await Promise.all([[1280, 720], [1280, 1024], [1024, 768], [2560, 1080], [1920, 1080], [844, 390]].map(async ([width, height]) => {
    const small = Math.min(width, height) < 500, ctx = await browser.newContext({ viewport: { width, height }, ...(small ? { hasTouch: true, isMobile: true } : {}) }); await fast(ctx, 3); const p = await ctx.newPage(); watch(p, `${width}x${height}`); await rig(p, [13, 10]);
    await p.goto(`${base}/app/?drinks&nobrief&nowelcome#/kings-cup`); await p.locator(".lobby-start").click(); await p.locator("#kb, .kc-stage").or(p.getByRole("button", { name: /^4/ })).first().waitFor(); if (!await p.locator("#kb, .kc-stage").count()) await p.getByRole("button", { name: /^4/ }).first().click(); await film(p, `film-${width}x${height}`);
    for (let i = 0; i < 2; i++) { const b = p.locator(".kb-acts .tg-btn, .kc-acts .tg-btn"); await b.click(); await p.locator(".kb-acts .btn-row button, .kc-acts .btn-row button, .grail-next button").first().waitFor({ timeout: 9000 }); if (!i) await p.locator(".kb-acts .btn-row button, .kc-acts .btn-row button, .grail-next button").first().click(); }
    await p.waitForTimeout(900); if (await p.locator("#kb").count()) await fits(p, `${width}x${height}`); else check(small, `${width}x${height}: no bath`); await shot(p, `shape-${width}x${height}`); await ctx.close();
  })); console.log("shapes looked at");
}
if (!only || only === "local") await local();
if (!only || only === "shapes") await shapes();
if (!only || only === "party") await group(N);
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Kings Cup: all good");
