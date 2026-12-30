// Odd One Out, Odd One Overboard: plays a solo run and a TV with phones to the end through the real Worker (run `npm run dev:nologin` first).
// Usage: node tests/overboard.mjs http://127.0.0.1:8787 [shots-dir] [solo|party|music] [phones, 2 to 8] [phone, "iPhone 13" unless named]
import { createRequire } from "node:module";
import { SETS } from "../site/js/data/oddoneout.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], N = +(process.argv[5] || 4), errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); };
const ODD = new Map(SETS.map((s) => [[...s.items].sort().join("|"), s.odd])), num = (t) => +(t || "").replace(/\D/g, "");
const browser = await chromium.launch(), K = 2.5;
const fast = (ctx) => ctx.addInitScript((k) => {
  const now = performance.now.bind(performance), t0 = now(), st = window.setTimeout, si = window.setInterval;
  performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
}, K);
const watch = (p, who) => { p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`)); };
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (shots && !taken.has(name)) { taken.add(name); if (wait) await p.waitForTimeout(wait); await p.screenshot({ path: `${shots}/${name}.png` }); } };
const state = (p) => p.evaluate(() => {
  const crates = [...document.querySelectorAll(".ob-crate")], say = document.querySelector(".ob-say"), box = document.querySelector(".nr-bot")?.getBoundingClientRect();
  return { set: crates.map((c) => c.querySelector(".ob-word").textContent).sort().join("|"), big: document.querySelector(".ob-t")?.textContent || "", ask: !!document.querySelector(".ob-say.ask"), live: !!document.querySelector("button.ob-crate:not(:disabled)"),
    leap: [...document.querySelectorAll(".ob-pool")].some((x) => x.style.opacity === "1" && +(x.firstChild.style.transform.match(/, (\d+)/)?.[1] || 999) < 545), final: !!document.querySelector(".ob-say.final"), over: !!document.querySelector(".result"), tags: [...document.querySelectorAll(".ob-tag")].map((x) => x.textContent), swim: [...document.querySelectorAll(".ob-swim")].filter((x) => +x.style.opacity > 0.5).length,
    low: [...document.querySelectorAll(".ob-tag")].some((x) => x.getBoundingClientRect().bottom > (box?.top ?? innerHeight) + 1), spill: [say, ...crates.map((c) => c.querySelector(".ob-word"))].some((e) => e && (e.scrollHeight > e.clientHeight + 5 || e.scrollWidth > e.clientWidth + 1)) };
});
const fits = (s, who) => { check(!s.spill, `${who}: words do not fit: ${s.big} ${s.set}`); check(!s.low, `${who}: a name tag is under the bottom row`); };

/** The intro film comes up after Start, once each time the app is opened, and Skip goes straight to the game. */
const film = async (p, name) => { await p.locator(".film").waitFor({ timeout: 15_000 }); await shot(p, name, 1500); await p.locator(".film-skip").click({ timeout: 5000 }); await p.locator(".film").waitFor({ state: "detached", timeout: 8000 }); };

/** Solo: right, then wrong until the water: it starts at 300 m. */
async function solo() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx); const p = await ctx.newPage(); watch(p, "solo");
  await p.goto(`${base}/app/?nobrief&nowelcome#/odd-one-out`); await p.locator(".lobby-start").waitFor(); await shot(p, "solo-lobby", 400); await p.locator(".lobby-start").click(); await p.locator(".fp .lobby-start").click({ timeout: 3000 }).catch(() => {}); // on your own you play online: start without waiting for anybody (tests/homes.mjs has the rest) await film(p, "solo-film");
  let last = "", asked = 0; const end = Date.now() + 90_000;
  while (Date.now() < end) {
    const s = await state(p); if (s.over) break; fits(s, "solo");
    if (s.live && s.set !== last) { last = s.set; asked++; await shot(p, "solo-question", 300); check(ODD.has(s.set), `unknown set: ${s.set}`); const odd = ODD.get(s.set), pick = asked === 1 ? odd : s.set.split("|").find((x) => x !== odd); await p.locator(".ob-crate", { has: p.locator(`.ob-word:text-is(${JSON.stringify(pick)})`) }).click({ timeout: 2500 }).catch((e) => check(false, `solo click: ${e.message.slice(0, 90)}`)); }
    else if (!s.ask && s.set) { if (asked === 1) await shot(p, "solo-right", 500); if (s.swim) await shot(p, "solo-water", 100); }
    await p.waitForTimeout(40);
  }
  check((await state(p)).over, "solo did not finish"); check(asked === 10, `solo asked ${asked} questions`); await shot(p, "solo-result", 900);
  const rows = await p.locator(".result .scoreboard:not(.hiscores) tr").count(); check(rows === 6, `solo: ${rows} players on the end page, not 6`); console.log(`solo: ${asked} questions`); await ctx.close();
}

/** A party: the first phone is always right; the second gets the first two wrong, then climbs out; the others get every third, fourth... one wrong; the last never answers. */
async function group() {
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await fast(ctx);
  const tv = await ctx.newPage(); watch(tv, "TV"); await tv.goto(`${base}/app/?nobrief&nowelcome`);
  const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
  const phones = await Promise.all(["Ann", "Bea", "Cal", "Dot", "Eddie", "Fran", "Gus", "Maximilian Longname"].slice(0, N).map(async (name) => {
    const c = await browser.newContext({ ...devices[process.argv[6] || "iPhone 13"] }); await fast(c); const ph = await c.newPage(); watch(ph, name);
    await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill(name); await ph.getByRole("button", { name: "Join" }).click();
    await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return ph;
  }));
  await tv.goto(`${base}/app/?nobrief&nowelcome#/odd-one-out`); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(500); await tv.locator(".lobby-start").click(); await tv.locator(".film").waitFor({ timeout: 15_000 }); await shot(phones[0], "phone-film", 600); check(/Eyes on the TV/.test(await phones[0].locator("body").innerText()), "the phones should say to watch the TV"); await film(tv, `tv${N}-film`);
  let asked = 0, last = "", most = 0, back = false, won = false; const T = `tv${N}-`, saw = new Set(), end = Date.now() + 240_000;
  while (Date.now() < end) {
    if (await tv.locator('.film[aria-label^="The winner"]').count()) { if (!won) { won = true; await film(tv, `tv${N}-winfilm`); } continue; } const t = await state(tv); if (t.over) break; fits(t, "TV"); most = Math.max(most, t.swim); back ||= /back in the air/.test(t.big);
    if (t.ask && t.set && t.set !== last) { last = t.set; asked++; }
    if (asked === 1 && t.ask) await shot(tv, T + "first", 400); if (asked === 1 && /^It was/.test(t.big)) await shot(tv, T + "reveal", 180); if (asked === 3 && t.swim) await shot(tv, T + "water"); if (asked === 6 && t.ask) await shot(tv, T + "question", 500);
    if (/in the water|swimming/.test(t.big)) await shot(tv, T + "swimming", 300); if (t.final) await shot(tv, T + "final", 700);
    if (t.leap) await shot(tv, T + "leap"); if (t.ask) { await tv.waitForTimeout(60); const u = await state(tv); if (u.ask) t.tags = u.tags; }
    if (t.ask) check(t.tags.every((x) => /^([\d,]+ m|Swimming|Thrown!)$/.test(x)), `TV: tags while asking: ${t.tags}`);
    await Promise.all(phones.map(async (ph, i) => {
      const s = await ph.evaluate(() => ({ set: [...document.querySelectorAll(".obp-word")].map((x) => x.textContent), open: !!document.querySelector(".obp-crates:not(.locked)"), wet: !!document.querySelector(".obp-sky.in"), page: document.querySelector(".obp:not(.ask) .obp-big")?.textContent || "",
        spill: (document.querySelector(".obp") && !document.querySelector(".obp-crates.locked") && (document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1)) || [...document.querySelectorAll(".obp-word")].some((e) => e.scrollHeight > e.clientHeight + 4 || e.scrollWidth > e.clientWidth + 1) })).catch(() => null); if (!s) return;
      check(!s.spill, `phone: does not fit: ${s.page} ${s.set}`);
      if (s.page) { const k = s.page.startsWith("Up ") && /\d/.test(s.page) ? "up" : s.page.replace(/\W/g, "").toLowerCase(); saw.add(k); if (k !== "getready") await shot(ph, `phone-${k}`, 700); }
      if (s.open && s.set.length) {
        if (asked === 2 && i === 1) await shot(ph, "phone-question"); if (s.wet) await shot(ph, "phone-question-wet");
        if (i === N - 1 && N > 1) return;
        const odd = ODD.get([...s.set].sort().join("|")), pick = i === 0 || (i === 1 ? asked > 2 : asked % (i + 1) !== 0) ? odd : s.set.find((x) => x !== odd), c = ph.locator(".obp-crate", { has: ph.locator(`.obp-word:text-is(${JSON.stringify(pick)})`) });
        if (i % 2) { await c.click({ timeout: 900 }).catch(() => {}); await c.click({ timeout: 900 }).catch(() => {}); } // tap, tap again
        else { const b = await c.boundingBox({ timeout: 900 }).catch(() => null); if (b) { await ph.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await ph.mouse.down(); await ph.mouse.move(b.x + b.width / 2 + 130, b.y + 10, { steps: 4 }); await ph.mouse.up(); } } // throw it
      }
    }));
    await tv.waitForTimeout(30);
  }
  check((await state(tv)).over, "party did not finish"); check(won, "no winner's film for the party"); check(asked === 10, `party asked ${asked} questions`); await shot(tv, T + "result", 1200);
  const done = await Promise.all(phones.map((ph) => ph.locator(".big-score").textContent({ timeout: 8000 }).then(num).catch(() => -1))); check(!done.includes(-1), "a phone has no final score");
  if (N > 1) check(done[N - 1] === 0, `the player who never answered scored ${done[N - 1]}`); check(done[0] === Math.max(...done) && done[0] > 500, `the player who was always right did not win: ${done}`); if (N > 1) check(most > 0, "nobody was in the water");
  for (const k of ["up", ...(N > 1 ? ["tooslow", "splash", "youreout"] : []), ...(N > 2 ? ["wrongcrate"] : [])]) check(saw.has(k), `no phone showed "${k}"`); console.log(`party of ${N} (${code}): ${asked} questions, scores ${done.join(", ")}; pages ${[...saw]}; back in the air ${back}`);
}
/** The song plays once on the start screen, the background tune loops under the game, neither overlaps the other, and leaving stops both. */
async function music() {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }), p = await b.newPage(); watch(p, "music");
  await p.addInitScript(() => { window.heard = []; const P = AudioBufferSourceNode.prototype, start = P.start, stop = P.stop;
    P.start = function (at = 0, ...a) { this.rec = { len: this.buffer.duration, loop: this.loop, on: true }; window.heard.push(this.rec); this.addEventListener("ended", () => { this.rec.on = false; }); return start.call(this, at, ...a); };
    P.stop = function (at = 0, ...a) { const r = this.rec, left = at - this.context.currentTime; if (r) { if (left > 5) setTimeout(() => { r.on = false; }, left * 1000); else r.on = false; } return stop.call(this, at, ...a); }; /* a song is told its own end when it starts */ });
  const on = () => p.evaluate(() => window.heard.filter((x) => x.on && x.len > 10).map((x) => `${x.len.toFixed(1)}${x.loop ? " loop" : ""}`).join(", "));
  const is = async (want, when) => { let got; for (let i = 0; i < 60; i++) { got = await on(); if (got === want) return; await p.waitForTimeout(200); } errors.push(`music: ${when} should be "${want}", was "${got}"`); };
  await p.goto(`${base}/app/?nobrief&nowelcome#/odd-one-out`); await p.locator(".lobby-start").waitFor(); await p.mouse.click(5, 400); await p.waitForTimeout(2500);
  const lobby = (await on()).split(", ").filter((x) => x !== "34.3 loop").join(", "); check(lobby === "22.3", `music: the start screen should play "22.3", was "${lobby}"`); // the lounge loop is there but silent
  await p.locator(".lobby-start").click(); await p.locator(".fp .lobby-start").click({ timeout: 3000 }).catch(() => {}); await is("12.0", "the film"); await p.locator(".film-skip").click(); await is("48.0 loop", "the game"); await p.locator(".ob-say.ask").waitFor({ timeout: 20000 }); await is("48.0 loop", "the first question");
  await p.evaluate(() => { location.hash = "#/"; }); await p.waitForTimeout(2500); check(!/48\.0|12\.0/.test(await on()), "music: leaving should stop the tune");
  await b.close(); console.log("music checked");
}
await Promise.all([(!only || only === "solo") && solo(), (!only || only === "party") && group(), (!only || only === "music") && music()].filter(Boolean));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Odd One Overboard: all good");
