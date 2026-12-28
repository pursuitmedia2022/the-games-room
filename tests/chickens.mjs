// Don't Count Your Chickens: checks the sums, then plays it solo and with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/chickens.mjs http://127.0.0.1:8787 [shots-dir] [sums|fox|solo|sell|party|shapes] [phones, 1 to 8]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 4), errors = [], ID = "chickens";
const check = (ok, what) => { if (!ok) errors.push(what); };
const browser = await chromium.launch();
const fast = (ctx, k) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, k);
const watch = (p, who) => { p.on("pageerror", (e) => { errors.push(`${who}: ${e.message}`); console.log(who, e.stack); }); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); p.on("response", (r) => r.status() === 404 && !r.url().includes("/api/") && errors.push(`${who}: missing ${r.url()}`)); };
const taken = new Set(), shot = async (p, name) => { if (shots && !taken.has(name)) { taken.add(name); await p.screenshot({ path: `${shots}/${name}.jpg`, type: "jpeg", quality: 88 }).catch(() => {}); } };
const open = async (p) => { await p.goto(`${base}/?nobrief&nowelcome#/${ID}`); await p.locator(".lobby-start").waitFor(); await p.waitForTimeout(300); };
const state = (p) => p.evaluate(() => {
  const t = (s) => document.querySelector(s)?.textContent.trim() || "", num = (s) => +(s || "").replace(/[^0-9]/g, "");
  return { over: !!document.querySelector(".cs-page, .cashier, .es, .result"), fox: document.querySelector(".fx-show:not(.out)") ? t(".fx-words") : "", say: t(".hh-say"), cash: num(t(".hh-cash")), choosing: !!document.querySelector(".choosing"), btn: document.querySelectorAll(".hh-btn").length,
    shut: document.querySelectorAll(".hh-spot:not(.open):not(.gone), .hh-own.in:not(.open)").length, gone: document.querySelectorAll(".hh-board .gone, .hh-board .hit").length, names: [...document.querySelectorAll(".hh-name b")].map((x) => x.textContent) };
});
/** Nothing may stick out of the screen, and nothing may lie on something else. */
const crowded = (p) => p.evaluate(() => {
  const out = [], box = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }, W = innerWidth, H = innerHeight, all = [...document.querySelectorAll(".hh-say, .hh-cash, .hh-sub, .hh-btn, .hh-name span, .hh-board span, .hh-spot:not(.gone)")].filter((e) => e.offsetParent !== null);
  const R = all.map((e) => [e, e.matches(".hh-spot, .hh-btn") ? e.getBoundingClientRect() : box(e)]);
  for (const [e, r] of R) if (r.width && (r.left < -1 || r.right > W + 1 || r.bottom > H + 1 || r.top < -1)) out.push(`off the screen: ${e.className || e.tagName} ${e.textContent}`);
  const nest = document.querySelector(".hh-nests").getBoundingClientRect().top, fox = document.querySelector(".hh-fox").getBoundingClientRect(), eggs = Math.max(...[...document.querySelectorAll(".hh-spot:not(.gone)")].map((e) => e.getBoundingClientRect().bottom));
  for (const [e, r] of R) if (e.closest(".hh-text") && r.width) { if (r.bottom > nest + 3) out.push(`on the nesting boxes: ${e.textContent}`); if (r.top < eggs - 3) out.push(`on the eggs: ${e.textContent}`); if (r.left < fox.right - 14 * W / 1600) out.push(`on the fox: ${e.textContent}`); }
  return out;
});
const foxFits = (p) => p.evaluate(() => { const s = document.querySelector(".fx-show"); if (!s) return []; const out = [], f = s.querySelector(".fx-fox").getBoundingClientRect(); if (f.left < -innerWidth * .02 || f.right > innerWidth * 1.02) out.push("the fox is off the side"); for (const w of s.querySelectorAll(".fx-words div")) { const r = document.createRange(); r.selectNodeContents(w); const b = r.getBoundingClientRect(); if (b.left < 0 || b.right > innerWidth) out.push(`words off the side: ${w.textContent}`); if (b.right > f.left + 12 && b.left < f.right - 12 && b.bottom > f.top + 12 && b.top < f.bottom - 12) out.push(`words on the fox: ${w.textContent}`); } return out; });

/** Every line the fox says, on every shape of screen, with all of its words up. */
async function fox() {
  await Promise.all([[1600, 900], [1280, 720], [1024, 768], [2560, 1080], [1536, 730], [844, 390]].map(async ([w, hh]) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: hh } }), p = await ctx.newPage(), tag = `fox ${w}x${hh}`; watch(p, tag); await fast(ctx, 1); await p.goto(`${base}/?nobrief&nowelcome#/${ID}`); await p.locator(".lobby-start").waitFor();
    await p.evaluate(() => { document.body.dataset.felt = "lk-hens"; const s = document.createElement("style"); s.textContent = ".fx-words span, .fx-fox, .fx-show { animation: none !important; }"; document.head.append(s); });
    const ids = await p.evaluate(async () => { window.F = await import("/js/lib/foxshow.js"); return Object.keys((await import("/js/data/foxlines.js")).FOX_LINES); });
    for (const id of [...ids, "win"]) {
      await p.evaluate((id) => { document.querySelector(".fx-show")?.remove(); window.F.foxSays(document.querySelector("main"), { alive: true, track: (t) => t }, id === "win" ? { scene: "stage", fox: "smug", rows: ["*Maximilian and Bartholomew win", "*$1,000,000!", "Each. I need to lie down."] } : id); }, id);
      await p.locator(".fx-fox img").waitFor(); await p.waitForTimeout(120); (await foxFits(p)).forEach((b) => errors.push(`${tag} ${id}: ${b}`)); await shot(p, `line-${w}x${hh}-${id}`);
    } await ctx.close();
  })); console.log("the fox's lines checked");
}
async function sums() {
  const ctx = await browser.newContext(), p = await ctx.newPage(); await p.goto(`${base}/?nobrief&nowelcome`);
  const bad = await p.evaluate(async () => {
    const { LOW, HIGH, rounds, offer, tidy, cash, sting } = await import("/js/lib/henhouse.js"), { QUIPS } = await import("/js/data/henquips.js"), { FOX_LINES } = await import("/js/data/foxlines.js"), out = [], ok = (v, w) => v || out.push(w), all = [...LOW, ...HIGH];
    ok(new Set(all).size === 24 && all[0] === 1 && all[23] === 1e6, "the prices");
    for (let n = 1; n < 9; n++) { const r = rounds(n); ok(r.length === 7 && r.reduce((a, b) => a + b) === 23 - n && r.every((v, i) => v > 0 && (!i || v <= r[i - 1])), `rounds for ${n}: ${r}`); }
    for (let i = 0; i < 4000; i++) { const left = all.filter(() => Math.random() < .4); if (left.length < 2) continue; const no = i % 7, o = offer(left, no, Math.random()); ok(Number.isInteger(o) && o >= 1 && o <= Math.max(...left), `an offer of ${o} for ${left}`); }
    ok(offer(all, 0) < offer(all, 3) && offer(all, 3) < offer(all, 6), "offers get better"); ok(tidy(63482) === 63000 && tidy(7.9) === 7 && cash(1e6) === "$1,000,000", "tidy prices");
    for (const v of all) ok(QUIPS[sting(v)] || sting(v) === "dollar", `nothing to say about ${v}`); for (const l of Object.values(QUIPS).flat()) ok(l.replace("{name}", "Maximilian").length < 40, `too long: ${l}`);
    for (const [k, l] of Object.entries(FOX_LINES)) ok(l.rows.join(" ").split(" ").length === l.at.length && l.at.every((t, i) => !i || t > l.at[i - 1]) && l.at.at(-1) < l.len, `the timing of ${k}`);
    return out;
  }); bad.forEach((b) => errors.push(`sums: ${b}`)); console.log("sums checked"); await ctx.close();
}
/** Watches the TV until the scores page, looking for things that overlap; does what a lone player does on the TV. seller = takes the offer after this many. */
async function tvPlay(p, tag, end, seller = 99, look = true) {
  let s, offers = 0, cracks = 0, foxes = new Set(), was = "";
  while (Date.now() < end) {
    s = await state(p); if (s.over) break;
    if (s.fox) { const k = s.fox.replace(/\W+/g, "-").slice(0, 16); if (!foxes.has(k)) { foxes.add(k); await p.waitForTimeout(500); if (look) (await foxFits(p)).forEach((b) => errors.push(`${tag}: ${b}`)); await p.waitForTimeout(500); await shot(p, `${tag}-fox-${k}`); } await p.waitForTimeout(120); continue; }
    if (s.say !== was) { was = s.say; if (look) { await p.waitForTimeout(170); const bad = await crowded(p).catch(() => []); bad.forEach((b) => errors.push(`${tag}: ${b}`)); if (bad.length) await shot(p, `${tag}-crowded`); } }
    if (s.choosing) { if (cracks === 0) await shot(p, `${tag}-keep`); if (cracks === 2) await shot(p, `${tag}-crack`); const n = cracks + 1; await p.keyboard.press(["ArrowRight", "ArrowDown", "ArrowLeft"][n % 3]); await p.keyboard.press("Enter"); if (await p.waitForFunction(() => !document.querySelector(".choosing"), null, { timeout: 1500 }).then(() => 1, () => 0)) cracks = n; }
    else if (s.btn) { offers++; await p.waitForTimeout(150); await shot(p, `${tag}-offer${offers === 1 ? "" : offers > 6 ? "-late" : "-mid"}`); if (offers >= seller) await p.locator(".hh-btn.sell").click(); else await p.keyboard.press("Enter"); await p.waitForTimeout(150); }
    else if (s.cash && s.gone > 8) await shot(p, `${tag}-open`);
    if (s.names.some((x) => /Thinking/.test(x))) await shot(p, `${tag}-thinking`);
    await p.waitForTimeout(60);
  }
  check(s.over, `${tag} did not finish: ${JSON.stringify(s)}`); await p.waitForTimeout(2500); await shot(p, `${tag}-result`); return { offers, cracks, foxes: foxes.size };
}
async function solo(seller, tag) {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 5); const p = await ctx.newPage(); watch(p, tag);
  await open(p); await shot(p, `${tag}-lobby`); await p.locator(".lobby-start").click();
  const r = await tvPlay(p, tag, Date.now() + 150_000, seller); console.log(tag, r);
  if (seller > 7) check(r.cracks === 23 && r.offers === 8, `${tag}: ${r.cracks} eggs picked and ${r.offers} choices, not 23 and 8`); else check(r.offers === seller, `${tag}: ${r.offers} offers`);
  const kept = await p.evaluate((id) => JSON.parse(localStorage.getItem("gamesroom:best:" + id))?.best, ID); check(+kept >= 1 && +kept <= 1e6, `the best kept is ${kept}`); await ctx.close();
}
async function party() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx, 6);
  const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name, i) => {
    await tv.waitForTimeout(i * 120); const c = await browser.newContext({ ...devices["iPhone 13"] }); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 15_000 }); return ph;
  }));
  await open(tv); await tv.locator(".lobby-start").click();
  const end = Date.now() + 200_000, saw = new Set(); let done = false, picks = 0, sold = 0;
  const pads = phones.map(async (ph, i) => { let offers = 0; while (!done && Date.now() < end) {
    const s = await ph.evaluate(() => ({ big: document.querySelector(".cp-big")?.textContent || "", grid: document.querySelector(".cp-pick")?.dataset.step, hit: !!document.querySelector(".cp-pickegg.hit, .cp-btn.hit"), btns: document.querySelectorAll(".cp-btn").length, tall: document.documentElement.scrollHeight - innerHeight, off: [...document.querySelectorAll(".cp > *, .cp-pickegg:not(.taken)")].some((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth + 1); }) })).catch(() => ({}));
    if (s.off) check(false, `phone: something is off the side (${s.big})`); if (s.big && s.tall > 2) check(false, `phone: has to scroll by ${s.tall} (${s.big})`);
    const k = s.big.replace(/^.* is choosing/, "waiting").replace(/\$[\d,]+/, "price").replace(/\d+/, ""); if (k && !saw.has(k)) { saw.add(k); await ph.waitForTimeout(60); await shot(ph, `phone-${k.replace(/\W+/g, "-").toLowerCase()}`); }
    if (s.grid && !s.hit) { picks++; const eggs = ph.locator(".cp-pickegg:not(.taken)"); await eggs.nth(s.grid === "pick" ? 0 : Math.floor(Math.random() * await eggs.count())).tap({ timeout: 500 }).catch(() => {}); }
    else if (s.btns && !s.hit) { offers++; const sell = i < N / 2 && offers > 2 + i; if (sell) sold++; await ph.locator(sell ? ".cp-btn.sell" : ".cp-btn.sit").tap({ timeout: 500 }).catch(() => {}); }
    await ph.waitForTimeout(90);
  } });
  const r = await tvPlay(tv, `tv${N}`, end); await tv.waitForTimeout(900); done = true; await Promise.all(pads);
  for (const k of ["Pick an egg to keep", "Crack an egg!", "It’s yours", "The fox will pay", "Sold!", "You win!"]) check(saw.has(k), `the phones never said "${k}"`);
  console.log(`party of ${N}: ${picks} eggs tapped, ${sold} sold, phones saw ${[...saw].join(" | ")}`, r); await ctx.close();
}
/** Other screen shapes: everything on the screen and nothing on top of anything else. */
async function shapes() {
  await Promise.all([[1280, 720], [1024, 768], [2560, 1080], [1536, 730], [844, 390, true]].map(async ([w, hh, phone]) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: hh }, isMobile: !!phone, hasTouch: !!phone }); await fast(ctx, 4); const p = await ctx.newPage(), tag = `shape-${w}x${hh}`; watch(p, tag);
    await open(p); await p.locator(".lobby-start").click(); const r = await tvPlay(p, tag, Date.now() + 100_000, 3); console.log(tag, r); await ctx.close();
  }));
}
await Promise.all(Object.entries({ sums, fox, solo: () => solo(99, "solo"), sell: () => solo(2, "sell"), party, shapes }).filter(([k]) => !only || only.split(",").includes(k)).map(([, f]) => f()));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Don't Count Your Chickens: all good");
