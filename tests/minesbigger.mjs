// Mine's Bigger: checks the rules, then plays it solo and with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/minesbigger.mjs http://127.0.0.1:8787 [shots-dir] [rules|solo|party|shapes] [phones, 1 to 8] [full|quick]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 4), SIZE = process.argv[6] || "quick", errors = [], ID = "mines-bigger", K = 4;
const check = (ok, what) => { if (!ok) errors.push(what); };
const browser = await chromium.launch();
const fast = (ctx, k = K) => ctx.addInitScript(([k, size]) => {
  localStorage.setItem("gamesroom:mb-size", size);
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval, an = Element.prototype.animate;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  Element.prototype.animate = function (f, o) { const a = an.call(this, f, o); a.playbackRate = k; return a; };
}, [k, SIZE]);
const watch = (p, who) => { p.on("pageerror", (e) => { errors.push(`${who}: ${e.message}`); console.log(who, e.stack); }); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set();
const shot = async (p, name) => { if (shots && !taken.has(name)) { taken.add(name); await p.screenshot({ path: `${shots}/${name}.png` }); } };
const state = (p) => p.evaluate(() => ({ over: !!document.querySelector(".cs-page, .cashier, .es, .result"), pick: !!document.querySelector(".mb.picking"), aim: !!document.querySelector(".mb-plate.aim"), beast: document.querySelector(".mb-beast")?.src.match(/(\w+)\.webp/)?.[1] || "", stones: document.querySelectorAll(".mb-fly .mb-stone").length,
  won: !!document.querySelector(".mb-site.won"), left: document.querySelector(".mb-side.l b")?.textContent || "", right: document.querySelector(".mb-side.r b")?.textContent || "", n: [...document.querySelectorAll(".mb-plate b")].map((b) => +b.textContent),
  bad: [...document.querySelectorAll(".mb-plate b")].some((b) => !(+b.textContent >= 0)), wide: [...document.querySelectorAll(".mb-quote")].filter((q) => { const r = document.createRange(); r.selectNodeContents(q); const s = q.closest(".mb").getBoundingClientRect().width / 1600; return r.getBoundingClientRect().width / s > 1080; }).map((q) => q.textContent) }));

/** The intro and the winner's film: looked at for a moment, then skipped. True if one was on. */
const film = async (p) => { const b = p.locator(".film:not(.out) .film-skip"); if (!await b.count()) return false; await p.locator(".film:not(.out)").locator("canvas, video").first().waitFor({ timeout: 5000 }).catch(() => {}); await p.waitForTimeout(300); await b.click({ timeout: 3000 }).catch(() => {}); await p.locator(".film:not(.out)").waitFor({ state: "detached", timeout: 5000 }).catch(() => {}); return true; };

async function rules() { // the sums behind every pick, in the page (the game imports from the site's root)
  const ctx = await browser.newContext(), p = await ctx.newPage(); await p.goto(`${base}/?nowelcome`);
  const bad = await p.evaluate(async () => {
    const { effect, targets, cpuPick, nextOrder } = await import("/js/games/table/mines-bigger.js"), { PHARAOH, speak } = await import("/js/data/pharaohlines.js"), out = [], is = (a, b, w) => JSON.stringify(a) !== JSON.stringify(b) && out.push(`${w}: ${JSON.stringify(a)}`);
    is(effect([5, 9], 6, 0, 1), { lay: 6, lose: 0 }, "a six"); is(effect([5, 9], 2, 0, 1), { lay: 2, lose: 2 }, "the cat"); is(effect([5, 1], 2, 0, 1), { lay: 1, lose: 1 }, "the cat finds one"); is(effect([5, 9], 1, 0, 1), { lay: 0, lose: 4 }, "the crocodile"); is(effect([5, 3], 1, 0, 1), { lay: 0, lose: 3 }, "the crocodile finds three"); is(effect([0, 0], 1, 0, null), { lay: 0, lose: 0 }, "nobody to eat");
    is(targets([4, 0, 2, 7], 0), [2, 3], "who can be bitten"); is(nextOrder([{ laid: 5, stones: 9 }, { laid: 0, stones: 9 }, { laid: 0, stones: 3 }]), [2, 1, 0], "the next order");
    for (let i = 0; i < 400; i++) { const st = [0, 1, 2, 3].map(() => Math.floor(Math.random() * 30)), d = [1, 2, 3].map(() => 1 + Math.floor(Math.random() * 6)), c = cpuPick(d, st, 1, 30); if (!(d[c.d] > 0) || c.at === 1 || (d[c.d] > 2 && c.at !== null)) out.push("an odd computer pick"); }
    for (const l of Object.values(PHARAOH).flat()) for (const n of ["Ann", "You"]) { const s = speak(l, n); if (/[{}]/.test(s) || /\byou (is|has|decides)\b/.test(s) || s.length > 78) out.push(`says "${s}"`); }
    return out;
  }); bad.forEach((b) => errors.push(`rules: ${b}`)); console.log("rules checked"); await ctx.close();
}
async function tvPlay(p, tag, end) {
  let s, seen = new Set(), picks = 0, films = 0;
  while (Date.now() < end) {
    s = await state(p); if (s.over) break; if (await film(p)) { films++; continue; }
    check(!s.bad, `${tag}: a pyramid below nothing: ${s.n}`); s.wide.forEach((q) => check(false, `${tag}: too long for the ledge: ${q}`));
    if (s.beast && !seen.has(s.beast)) { await p.waitForTimeout(s.beast === "croc" ? 260 : 150); seen.add(s.beast); await shot(p, `${tag}-${s.beast}`); }
    if (s.stones > 1) await shot(p, `${tag}-building`); if (/Round 3/.test(s.right) && s.left.includes("pick")) await shot(p, `${tag}-round3`); if (/Last/.test(s.right)) await shot(p, `${tag}-last`); if (s.won) { await p.waitForTimeout(300); await shot(p, `${tag}-won`); }
    if (s.aim) { await shot(p, `${tag}-aim`); await p.keyboard.press("Enter"); } else if (s.pick) { picks++; if (picks === 2) await shot(p, `${tag}-pick`); const dice = p.locator(".rd-die:not(:disabled)"), n = await dice.count(); const low = picks % 3 === 0; await dice.nth(low ? n - 1 : 0).click({ timeout: 900, position: undefined, force: true }).catch(() => {}); }
    await p.waitForTimeout(40);
  }
  check(s.over, `${tag} did not finish: ${s.left} / ${s.right}`); await p.waitForTimeout(500); await shot(p, `${tag}-result`); check(films === 2 || (tag === "solo" && films === 1), `${tag}: ${films} films`); return { picks, seen };
}
async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/?nowelcome#/${ID}`); await p.locator(".lobby-start").waitFor(); await p.waitForTimeout(400); await shot(p, "solo-lobby"); await p.locator(".lobby-start").click();
  const r = await tvPlay(p, "solo", Date.now() + 80_000); console.log(`solo: ${r.picks} picks, saw ${[...r.seen]}`);
  const sent = await p.evaluate(async (id) => (await fetch(`/api/scores/${id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Test", score: 1000 }) })).status, ID); check(sent === 200, `the board refused a score (${sent})`);
  await ctx.close();
}
async function party() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 3);
  const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name, i) => {
    await tv.waitForTimeout(i * 120); const c = await browser.newContext({ ...devices["iPhone 13"] }); await fast(c, 3); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); return ph;
  }));
  await tv.goto(`${base}/?nowelcome#/${ID}`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click();
  const end = Date.now() + 170_000; let done = false, picks = 0; const saw = new Set();
  const pads = phones.map(async (ph, i) => { while (!done && Date.now() < end) {
    const s = await ph.evaluate(() => ({ big: document.querySelector(".bp-big")?.textContent || "", die: document.querySelectorAll(".bp-die:not(:disabled)").length, row: document.querySelectorAll(".bp-row").length, n: !!document.querySelector(".bp-n"), off: [...document.querySelectorAll(".bp > *")].some((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth + 1); }) })).catch(() => ({}));
    if (s.off) check(false, `phone: something is off the side (${s.big})`);
    const k = /Take a die|eaten|robbed!|robbed\?|Crunch|Yours is|wins/.exec(s.big)?.[0] || (s.n ? "waiting" : ""); if (k && !saw.has(k)) { saw.add(k); await ph.waitForTimeout(120); await shot(ph, `phone-${k.replace(/\W/g, "").toLowerCase()}${k.includes("?") ? "-who" : ""}`); }
    if (s.row) await ph.locator(".bp-row").first().click({ timeout: 500 }).catch(() => {});
    else if (s.die) { picks++; const low = picks % 3 === 0; await ph.locator(".bp-die:not(:disabled)").nth(low ? s.die - 1 : 0).click({ timeout: 500 }).catch(() => {}); }
    await ph.waitForTimeout(70);
  } });
  const r = await tvPlay(tv, `tv${N}`, end); await tv.waitForTimeout(900); done = true; await Promise.all(pads);
  if (N > 1) check(saw.has("Take a die") && saw.has("wins") && saw.has("Yours is"), `a phone screen is missing, saw ${[...saw]}`);
  console.log(`party of ${N} (${code}): saw ${[...r.seen]}, phones saw ${[...saw].join(", ")}`); await ctx.close();
}
/** Other screen shapes: everything has to stay on the screen. */
async function shapes() {
  await Promise.all([[1280, 720], [1366, 1024], [1280, 800], [2560, 1080], [844, 390, true]].map(async ([w, hh, phone]) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: hh }, isMobile: !!phone, hasTouch: !!phone }); await fast(ctx); const p = await ctx.newPage(); watch(p, `${w}x${hh}`);
    await p.goto(`${base}/?nowelcome#/${ID}`); await p.locator(".lobby-start").waitFor(); await p.locator(".lobby-start").click(); for (let i = 0; i < 300 && !await film(p); i++) await p.waitForTimeout(30); await p.locator(".mb.picking").waitFor({ timeout: 40_000 }); await p.waitForTimeout(400);
    const off = await p.evaluate(() => [...document.querySelectorAll(".mb-plate, .mb-king, .mb-side, .mb-quote, .mb-mark")].filter((e) => { const r = e.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map((e) => e.className));
    check(!off.length, `${w}x${hh}: off the screen: ${off}`); await shot(p, `shape-${w}x${hh}`); await ctx.close();
  })); console.log("shapes checked");
}
await Promise.all(Object.entries({ rules, solo, party, shapes }).filter(([k]) => !only || only === k).map(([, f]) => f()));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Mine's Bigger: all good");
