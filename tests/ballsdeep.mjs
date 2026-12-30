// Balls Deep, The Parents Are Away: plays solo and a TV with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/ballsdeep.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|shapes|challenges] [phones, 2 to 8] [phone, "iPhone 13" unless named]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 8), errors = [];
const check = (ok, what) => { if (!ok && !errors.includes(what)) errors.push(what); }, num = (t) => +(t || "").replace(/\D/g, "");
const browser = await chromium.launch();
const fast = (ctx, k = 4) => ctx.addInitScript((k) => {
  localStorage.setItem("gamesroom:adult", "1");
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); p.on("response", (r) => r.status() === 404 && /balls-deep/.test(r.url()) && errors.push(`missing ${r.url()}`)); };
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
/** What is on the TV, and anything that does not fit. */
const state = (p) => p.evaluate(() => {
  const q = (s) => document.querySelector(s), box = q(".bp-box")?.getBoundingClientRect(), bad = [], lid = q(".bp-lid")?.getBoundingClientRect(), open = !!q(".bp-party.open"), k = lid ? lid.width / 1120 : 1;
  if (box) {
    if (open) for (const e of document.querySelectorAll(".bp-in > *, .bp-in .btn, .bp-card, .bpg > *")) { const r = e.getBoundingClientRect(); if (r.width && (r.top < lid.top + 14 * k || r.bottom > lid.bottom - 14 * k || r.left < lid.left + 20 * k || r.right > lid.right - 20 * k)) bad.push(`off the lid: ${e.className} ${e.textContent.slice(0, 50)}`); }
    for (const e of document.querySelectorAll(".bp-mid > *, .bp-side, .bp-tape span")) if (e.scrollWidth > e.clientWidth + 1) bad.push(`cut off: ${e.textContent}`);
    const s = q(".bp-say p"); if (s && s.scrollHeight > 176) bad.push(`too long: ${s.textContent}`);
    if (Math.abs(box.bottom - innerHeight) > 2) bad.push("the pizza box is not on the bottom edge");
  }
  return { bad, open: open && lid.top < innerHeight * .5, title: q(".bp-h")?.textContent || "", mid: q(".bp-mid b")?.textContent || "", say: q(".bp-say p")?.textContent || "", over: q(".bp-over h2")?.textContent || "", close: !!q(".bp-party.close"), broken: document.querySelectorAll(".bp-broken img").length, x: document.querySelectorAll(".bp-icons img.x").length, up: document.querySelectorAll(".bp-cups img").length, round: +(document.querySelector(".bp-round")?.textContent.match(/(\d+) of/)?.[1] || 0),
    cards: document.querySelectorAll("button.bp-card:not(:disabled)").length, results: !!q(".bp-results"), ch: [...(q(".bp-lid .bpg")?.classList || [])].find((c) => c.startsWith("ch-")) || "", done: !!q(".result") };
});
/** One go at whatever button is there. Good enough to finish every challenge. */
const poke = (p, root) => p.evaluate((root) => {
  const all = [...document.querySelectorAll(root + " button:not(:disabled)")]; if (!all.length) return;
  const b = all.find((x) => /^(DRINK!|MASH!|Throw!|Lock aim|I'm ready)$/.test(x.textContent.trim())) || all[Math.floor(Math.random() * all.length)];
  if (/^Wait/.test(b.textContent)) return; if (/Stop|Shoot/.test(b.textContent) && Math.random() < .93) return; b.click();
}, root).catch(() => {});

/** The winner's film, before the cashier page. */
const won = async (p, name) => { const f = p.locator(".film:not(.out)"); if (!await f.count()) return 0; await shot(p, name, 2500); await p.locator(".film-skip").click({ timeout: 5000 }).catch(() => {}); await f.waitFor({ state: "detached", timeout: 20_000 }).catch(() => {}); return 1; };
async function follow(tv, tag, poker, limit) {
  const end = Date.now() + limit, rounds = new Set(), games = new Set(), breaks = new Set(); let last = 0, was = null, talk = "", films = 0, top = "";
  while (Date.now() < end) {
    if (await won(tv, `${tag}-film-win`)) { films++; continue; }
    const s = await state(tv); if (s.done) break; if (/home/.test(s.over)) top = await tv.locator(".bp-over b").textContent({ timeout: 500 }).catch(() => top); was = s; s.bad.forEach((b) => check(false, `${tag}: ${b}`)); if (s.round) rounds.add(s.round); if (s.ch) games.add(s.ch);
    if (s.say && !s.over) await shot(tv, `${tag}-say`, 120); if (s.open && /poison/.test(s.title)) await shot(tv, `${tag}-pick`, 200); if (s.open && s.results) await shot(tv, `${tag}-results`, 150);
    if (s.open && !/poison/.test(s.title) && !s.results && (s.ch || !tag.startsWith("solo"))) await shot(tv, `${tag}-play`, 150); if (s.title === "Line it up" && s.open) await shot(tv, `${tag}-aim`, 100);
    if (/to throw|, throw!/.test(s.mid) && !s.open && !s.over) await shot(tv, `${tag}-throw`, 60); if (s.over === "SUNK!") await shot(tv, `${tag}-sunk`, 200); if (s.broken > last && s.close) { last = s.broken; breaks.add(s.mid); await shot(tv, `${tag}-smash${last}`, 60); } if (/home/.test(s.over)) { await shot(tv, `${tag}-home`, 300); check(s.broken === s.x, `${tag}: ${s.x} cups down but ${s.broken} things broken`); check(s.up + s.x === 12, `${tag}: ${s.up} cups up, ${s.x} down`); }
    if (s.round === 7 && !s.open && !s.over && !s.close) await shot(tv, `${tag}-late`, 100);
    if (process.env.TALK && s.mid + s.title + s.say !== talk) { talk = s.mid + s.title + s.say; console.log(((Date.now() - end + limit) / 1000).toFixed(1), s.round, s.mid, "|", s.title, "|", s.say); }
    await poker(s); await tv.waitForTimeout(25);
  }
  check(films === (/^(Dead|The House)/.test(top) ? 0 : 1), `${tag}: ${films} winner's films after "${top}"`); const s = await state(tv); check(s.done, `${tag} did not finish: ${JSON.stringify(was)}`); await shot(tv, `${tag}-end`, 900); console.log(`${tag}: ${top} ${rounds.size} rounds, ${films} film, games ${[...games]}, broke ${[...breaks].join(" / ")}`);
}
/** The intro film plays once the game has started. See that it plays, then skip it. */
const film = async (p, name, phone) => { const f = p.locator(".film"); if (!await f.waitFor({ timeout: 20_000 }).then(() => 1, () => 0)) return check(false, "no intro film"); if (name) await shot(p, name, 1200); if (phone) check(/parents are away/i.test(await phone.locator("body").innerText()), "phones should say the film is on"); await p.locator(".film-skip").click({ timeout: 5000 }).catch(() => {}); await f.waitFor({ state: "detached", timeout: 20_000 }); };
async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 5); const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/app/?drinks&nobrief&nowelcome#/balls-deep`); await p.locator(".lobby-start").waitFor(); await shot(p, "solo-lobby", 400); await p.locator(".lobby-start").click();
  const one = p.getByRole("button", { name: "1", exact: true }); await one.or(p.locator(".film")).first().waitFor(); if (await one.isVisible()) await one.click(); await film(p, "solo-film"); await p.locator("#bp").waitFor(); await shot(p, "solo-start", 500);
  await follow(p, "solo", () => poke(p, ".bp-lid"), 170_000); await ctx.close();
}
async function group() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 5); const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?drinks&nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name) => {
    const c = await browser.newContext({ ...devices[process.argv[6] || "iPhone 13"] }); await fast(c, 3); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph;
  }));
  await tv.goto(`${base}/app/?drinks&nobrief&nowelcome#/balls-deep`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click(); await film(tv, `tv${N}-film`, phones[0]); await tv.locator("#bp").waitFor(); await shot(tv, `tv${N}-start`, 500);
  await follow(tv, `tv${N}`, () => Promise.all(phones.map(async (ph) => {
    const f = await ph.evaluate(() => { const c = document.querySelector(".bp-ph"); return { what: !c ? (document.querySelector(".wait-text") ? "wait" : "") : c.querySelector(".bp-pcards") ? "pick" : c.classList.contains("throw") ? "throw" : [...(c.querySelector(".bpg")?.classList || [])].find((x) => x.startsWith("ch-")) || "", live: !!document.querySelector(".bp-ph button:not(:disabled)"), bad: !!c && (document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1), felt: document.body.dataset.felt }; }).catch(() => null); if (!f) return;
    check(!f.bad, `phone: ${f.what} does not fit`); if (f.what && (f.live || f.what === "wait")) { check(f.felt === "lk-party", `phone felt ${f.felt} on ${f.what}`); await shot(ph, `phone-${f.what}`, 60); }
    if (f.what === "throw") { const z = await ph.locator(".bp-pball").boundingBox({ timeout: 400 }).catch(() => null); if (z) { const x = z.x + 35, y = z.y + 35; await ph.mouse.move(x, y).catch(() => {}); await ph.mouse.down().catch(() => {}); for (let i = 1; i < 6; i++) await ph.mouse.move(x + i, y - i * 22).catch(() => {}); await ph.mouse.up().catch(() => {}); await ph.waitForTimeout(120); if (Math.random() < .5) await ph.locator(".pk-pill").click({ timeout: 300 }).catch(() => {}); } }
    else if (f.what && f.what !== "wait") await poke(ph, ".bp-ph");
  })), 230_000);
  const done = await Promise.all(phones.map((ph) => ph.locator(".big-score").textContent({ timeout: 8000 }).then(num).catch(() => -1))); check(!done.includes(-1), "a phone has no final score"); console.log(`party of ${N}: scores ${done.join(", ")}`);
}
/** The lid with the pick on it, and the table, at other screen shapes. */
async function shapes() {
  await Promise.all([[1280, 720], [1024, 768], [1366, 1024], [2560, 1080], [3840, 1080], [1180, 820], [844, 390]].map(async ([w, hh]) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: hh }, ...(hh < 500 ? { hasTouch: true, isMobile: true } : {}) }); await fast(ctx); const p = await ctx.newPage(), t = `${w}x${hh}`; watch(p, t);
    await p.goto(`${base}/app/?drinks&nobrief&nowelcome#/balls-deep`); await p.locator(".lobby-start").waitFor(); await p.locator(".lobby-start").click(); const eight = p.getByRole("button", { name: "8", exact: true }); await eight.click({ timeout: 6000 }); await film(p, `shape-${t}-film`); await p.locator("#bp").waitFor({ timeout: 20_000 }); await shot(p, `shape-${t}`, 500);
    await p.locator(".bp-party.open").waitFor({ timeout: 20_000 }); await p.waitForTimeout(400); (await state(p)).bad.forEach((b) => check(false, `${t}: ${b}`)); await shot(p, `shape-${t}-pick`); await ctx.close();
  }));
  console.log("shapes done");
}
/** Every challenge, on the lid and on the phone's card. */
async function challenges() {
  const ids = ["quick", "chug", "pour", "mash", "shell", "hilo", "rps", "trivia", "memory", "bounce", "dare"], ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 1); const p = await ctx.newPage(); watch(p, "challenges"); await p.goto(`${base}/app/?drinks&nobrief&nowelcome#/balls-deep`); await p.locator(".lobby-start").waitFor(); await p.locator(".lobby-start").click(); await p.getByRole("button", { name: "2", exact: true }).click(); await film(p); await p.locator(".bp-party.open").waitFor({ timeout: 20_000 });
  for (const id of ids) {
    await p.evaluate(async (id) => { const g = await import("/js/lib/bpgames.js"), c = g.challenge(id), box = document.querySelector(".bp-in"); box.innerHTML = `<div class="bp-l"><div class="bp-h">${c.name}</div><div class="bp-how">${c.how}</div></div><div class="bp-r"><div class="bp-play"></div></div>`; g.runChallenge(id, box.querySelector(".bp-play"), { seed: 7, data: { q: "Which famous scientist, who has a unit of force named after him, was once in charge of the Royal Mint?", a: "Isaac Newton", opts: ["Isaac Newton", "Michael Faraday", "James Prescott Joule", "Alessandro Volta"], dare: "Call the last person you texted and say 'I know what you did'." } }); }, id);
    await p.waitForTimeout({ quick: 400, shell: 900, memory: 1100, trivia: 300, dare: 300, hilo: 200, rps: 200 }[id] || 3100); if (id === "hilo" || id === "rps") await p.locator(".bpg-btn").first().click(); await p.waitForTimeout(350);
    (await state(p)).bad.forEach((b) => check(false, `${id}: ${b}`)); if (shots) await p.locator(".bp-lid").screenshot({ path: `${shots}/ch-${id}.png` });
  }
  console.log("challenges done");
}
const jobs = { solo, party: group, shapes, challenges }; for (const k of Object.keys(jobs)) if (!only || only === k) await jobs[k]();
await browser.close(); if (errors.length) { console.log("PROBLEMS\n" + errors.slice(0, 40).join("\n")); process.exit(1); } console.log("all good");
