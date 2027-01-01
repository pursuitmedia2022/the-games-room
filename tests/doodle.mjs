// Doodle Duel: Before Words. The mammoth draws (solo), then a TV and phones where players draw and guess, through the real Worker
// (run `npm run dev:nologin` first). Fails on a page error, a game that doesn't finish, or anything over the edge or on top of something else.
// Usage: node tests/doodle.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|shapes] [phones, 2 to 8]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 3), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); };
const browser = await chromium.launch();
const fast = (ctx, k) => ctx.addInitScript((k) => {
  if (location.protocol === "about:") return; // the blank page between two games
  localStorage.setItem("gamesroom:adult", "1");
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set(), shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }).catch(() => {}); } };
const lobby = async (p, mode) => { await p.goto("about:blank"); await p.goto(`${base}/app/?nobrief&nowelcome#/doodle-duel`); await p.locator(".dd-mopt").filter({ hasText: mode }).click(); check(await p.evaluate(() => document.body.dataset.felt) !== "lk-cave", "the lobby lost its usual look"); await p.getByRole("button", { name: "Start" }).click(); const f = p.locator(".film"); if (!await f.waitFor({ timeout: 20_000 }).then(() => 1, () => 0)) return check(false, "no intro film"); await shot(p, "film", 1200); await p.locator(".film-skip").click(); };
/** In the cave: nothing off the screen, the drawing clear of the players, names whole. */
const fits = async (p, who) => { const bad = await p.evaluate(() => {
  if (!document.querySelector("#cv")) return ["no cave"];
  const box = (s) => [...document.querySelectorAll(s)].filter((e) => getComputedStyle(e).opacity !== "0").map((e) => [e, e.getBoundingClientRect()]), bad = [], k = document.querySelector("#cv").getBoundingClientRect().width / 1600;
  for (const [e, r] of box(".cv-chip, .cv-tag > *, .cv-word, .cv-round, .cv-secs, .cv-embers, .cv-wall, .cv-acts button, .cv-house .answer")) if (r.width && (r.left < -1 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight + 1)) bad.push(`off the screen: ${e.className} ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
  const wall = document.querySelector(".cv-wall").getBoundingClientRect(), top = document.querySelector(".topbar").getBoundingClientRect().bottom, word = document.querySelector(".cv-word").getBoundingClientRect();
  if (word.top < top - 14 * k) bad.push(`the word is under the header by ${Math.round((top - word.top) / k)}`);
  for (const [e, r] of box(".cv-chip svg")) if (r.top < wall.bottom - 6 * k) bad.push(`a chip is over the drawing by ${Math.round((wall.bottom - r.top) / k)}`);
  for (const [e, r] of box(".cv-say.on")) if (r.top < wall.bottom - 12 * k) bad.push(`"${e.textContent}" is over the drawing by ${Math.round((wall.bottom - r.top) / k)}`);
  const tags = box(".cv-tag"); tags.forEach(([, r], i) => { if (i && r.left < tags[i - 1][1].right - 1) bad.push("name tags overlap"); });
  for (const [e] of box(".cv-house .answer .label")) if (e.scrollWidth > e.clientWidth + 1) bad.push(`cut off: ${e.textContent}`);
  return [...new Set(bad)];
}); check(!bad.length, `${who}: ${bad.join("; ")}`); };

/** The winner's film plays before the end page: see it, then skip it. */
let painted = 0; const winFilm = async (p, name) => { if (!await p.locator(".film:not(.out)").count()) return false; painted++; await shot(p, name, 1500); await p.locator(".film-skip").click({ timeout: 2000 }).catch(() => {}); await p.locator(".film").waitFor({ state: "detached", timeout: 5000 }); return true; };
async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 5); const p = await ctx.newPage(); watch(p, "solo");
  await lobby(p, "The House draws"); let n = 0; const end = Date.now() + 100_000;
  while (Date.now() < end && !await p.locator(".result").count()) {
    if (await winFilm(p, "solo-winfilm")) continue;
    const a = p.locator(".cv-ask button.answer:not([disabled])"), next = p.locator(".cv-acts button");
    if (await next.count()) { await shot(p, `solo-told${n}`, 700); await fits(p, "solo, told"); await next.click({ timeout: 800 }).catch(() => {}); }
    else if (await a.count() === 4) { n++; await p.waitForTimeout(n === 1 ? 1500 : 500); if (n === 1) { await shot(p, "solo-drawing"); await fits(p, "solo"); } if (n === 2) await p.waitForTimeout(6000); else await a.nth(n % 4).click({ timeout: 800 }).catch(() => {}); }
    await p.waitForTimeout(50);
  }
  check(await p.locator(".result").count(), "solo did not finish"); check(n === 10, `solo had ${n} rounds`); await shot(p, "solo-end", 600); await ctx.close(); console.log(`solo: ${n} rounds`);
}

async function party(n) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 5); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, n).map(async (name) => {
    const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c, 5); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph;
  }));
  await lobby(tv, "Players draw"); const T = `tv${n}-`; let word = "", drew = false, rounds = 0; const end = Date.now() + 110_000;
  const paint = async (ph) => { // a house, a sun, then something rubbed out
    const b = await ph.locator(".dd-pcanvas").boundingBox(); if (!b) return; const line = async (ink, pts) => { if (ink != null) await ph.locator(".dd-ink").nth(ink).click(); await ph.mouse.move(b.x + b.width * pts[0][0], b.y + b.height * pts[0][1]); await ph.mouse.down(); for (const [x, y] of pts.slice(1)) await ph.mouse.move(b.x + b.width * x, b.y + b.height * y, { steps: 4 }); await ph.mouse.up(); };
    await line(0, [[.25, .9], [.25, .45], [.5, .18], [.75, .45], [.75, .9], [.25, .9]]); await line(5, [[.44, .9], [.44, .62], [.57, .62], [.57, .9]]); await line(3, Array.from({ length: 17 }, (_, i) => [.88 + .07 * Math.cos(i * .4), .17 + .09 * Math.sin(i * .4)])); await line(1, [[.05, .92], [.95, .92]]);
    await ph.locator(".dd-tool").first().click(); await line(null, [[.3, .92], [.4, .92]]);
  };
  painted = 0; while (Date.now() < end && !await tv.locator(".result").count()) {
    if (await winFilm(tv, `${T}winfilm`)) continue;
    const next = tv.locator(".cv-acts button"); if (await next.count()) { if (!drew) { await tv.waitForTimeout(60); } else { rounds++; drew = false; word = ""; if (rounds < 3) { await shot(tv, `${T}told${rounds}`, 900); await fits(tv, `TV of ${n}, told`); } } await next.click({ timeout: 800 }).catch(() => {}); continue; }
    if (await tv.locator(".cv-pick").count()) await shot(tv, `${T}pick`, 1000);
    await Promise.all(phones.map(async (ph, i) => {
      const has = (s) => ph.locator("#pad " + s).count();
      if (await has(".dd-word")) { await shot(ph, "phone-pick", 150); await ph.locator(".dd-word").nth(rounds % 3).click({ timeout: 800 }).catch(() => {}); return; }
      if (await has(".dd-pcanvas") && !drew) { word = await ph.locator(".dd-pword b").textContent().catch(() => ""); if (!word) return; await paint(ph); drew = true; await shot(ph, "phone-draw", 200); return; }
      if (await has(".dd-gin") && word && drew) {
        const tries = await ph.locator(".dd-mine span").count(), go = async (t) => { await ph.locator(".dd-gin").fill(t, { timeout: 800 }).catch(() => {}); await ph.locator(".dd-gform button").click({ timeout: 800 }).catch(() => {}); };
        if (!tries) { await go(["banana split", "a mammoth", "ugh", "egg", "my mother in law", "two suns", "rock", "fire"][i]); if (i === 1) { await shot(ph, "phone-guess", 200); await shot(tv, `${T}drawing`); await fits(tv, `TV of ${n}, drawing`); } }
        else if (tries === 1 && !(rounds === 1 && i < 3)) await go(word.toLowerCase());
      }
    }));
    await tv.waitForTimeout(30);
  }
  check(await tv.locator(".result").count(), `the party of ${n} did not finish`); check(painted === 1, `the party of ${n} saw ${painted} winner films`); check(rounds === (n <= 4 ? n * 2 : n), `the party of ${n} had ${rounds} rounds`); await shot(tv, `${T}end`, 600); console.log(`party of ${n}: ${rounds} rounds`);
  // the same phones, the mammoth drawing
  await lobby(tv, "The House draws"); await Promise.all(phones.map(async (ph, i) => { await ph.locator(".dd-ans").first().waitFor({ timeout: 20_000 }); if (!i) await shot(ph, "phone-slabs", 200); if (i < n - 1) await ph.locator(".dd-ans").nth(i % 4).tap(); }));
  await shot(tv, `${T}house`, 300); await fits(tv, `TV of ${n}, the mammoth drawing`); await phones[n - 1].locator(".dd-ans").first().tap(); await tv.locator(".cv-acts button").waitFor({ timeout: 9000 }); await shot(tv, `${T}house-told`, 900); await fits(tv, `TV of ${n}, the mammoth's answer`);
  await Promise.all([ctx, ...phones.map((p) => p.context())].map((c) => c.close()));
}
async function shapes() {
  await Promise.all([[1280, 720], [1280, 800], [1024, 768], [2560, 1080], [1920, 1080], [1180, 820], [844, 390]].map(async ([width, height]) => {
    const small = Math.min(width, height) < 500, ctx = await browser.newContext({ viewport: { width, height }, ...(small ? { hasTouch: true, isMobile: true } : {}) }); await fast(ctx, 2); const p = await ctx.newPage(); watch(p, `${width}x${height}`);
    await lobby(p, "The House draws"); await p.locator(".answers button.answer").first().waitFor({ timeout: 20_000 }); await p.waitForTimeout(3500);
    if (await p.locator("#cv").count()) await fits(p, `${width}x${height}`); else check(small, `${width}x${height}: no cave`); await shot(p, `shape-${width}x${height}`); await ctx.close();
  })); console.log("shapes looked at");
}
if (!only || only === "solo") await solo();
if (!only || only === "shapes") await shapes();
if (!only || only === "party") await party(N);
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Doodle Duel: all good");
