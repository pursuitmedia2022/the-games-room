// Press Play: several screens in "different homes" find each other in the Live at Eight lobby and play the same show through the real Worker
// (run `npm run dev:nologin` first). Usage: node tests/online.mjs http://127.0.0.1:8787 [shots-dir] [two|cpu|leave|blip|cut|cancel|phone]
import { createRequire } from "node:module";
import { QUESTIONS } from "../site/js/data/questions.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); };
const ANSWER = new Map(Object.values(QUESTIONS).flat().map((q) => [q.q, q.a]));
const browser = await chromium.launch(), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const taken = new Set();
const shot = async (p, name, wait = 0) => { if (!shots || taken.has(name)) return; taken.add(name); if (wait) await sleep(wait); await p.screenshot({ path: `${shots}/${name}.png` }); };

/** A screen in some home. Its clock can be made to run faster (window.__k) once the table is found; the server's never does. */
async function home(name, { subject = "mixed", at = "", test = name, view = shots ? { width: 1600, height: 900 } : { width: 960, height: 600 }, sockets } = {}) {
  const ctx = await browser.newContext({ viewport: view });
  await ctx.addInitScript(([name, subject, at]) => {
    localStorage.setItem("gamesroom:table", at);
    localStorage.setItem("gamesroom:name", name); localStorage.setItem("gamesroom:subject:one-take", subject);
    const now = performance.now.bind(performance), st = window.setTimeout, si = window.setInterval; let was = now(), t = was, k = 1;
    performance.now = () => { const n = now(); t += (n - was) * k; was = n; return t; };
    Object.defineProperty(window, "__k", { set(v) { performance.now(); k = v; }, get: () => k });
    window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
    window.log = {}; // question -> what this screen showed about it
    si(() => {
      const q = document.querySelector(".ls-scr .question")?.textContent; if (q) { window.lastQ = q; (window.log[q] ||= {}).o = [...document.querySelectorAll(".ls-ans")].map((x) => x.dataset.value).join("|"); }
      const big = document.querySelector(".ls-scr .ls-big")?.textContent;
      if (big && window.lastQ && window.log[window.lastQ] && !/^Round|^Live/.test(big) && !/wins? the round|shared/.test(big)) window.log[window.lastQ].s = [...document.querySelectorAll(".ls-p")].map((p) => `${p.querySelector(".ls-name b").textContent}${p.classList.contains("out") ? " out" : ""} ${p.querySelector(".ls-pts").textContent}`).join(", ");
    }, 40);
  }, [name, subject, `-${process.pid}-${at}`]);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`${test}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${test}: ${m.text()}`));
  if (sockets) await p.routeWebSocket(/\/api\/online\//, (ws) => { if (sockets.off) return ws.close(); const s = ws.connectToServer(); sockets.list.push({ ws, s }); if (sockets.lag) { ws.onMessage((m) => setTimeout(() => s.send(m), sockets.lag)); s.onMessage((m) => setTimeout(() => ws.send(m), sockets.lag)); } });
  await p.goto(`${base}/app/?nowelcome#/one-take`); await p.locator(".lobby-start").waitFor({ timeout: 20_000 }); await sleep(1500);
  return p;
}
const press = (p) => p.locator(".lobby3 .lsub > .btn-row .lobby-start").click();
const see = (p) => p.evaluate(() => ({ q: document.querySelector(".ls-scr .question")?.textContent, live: !!document.querySelector("button.ls-ans:not(:disabled)"), o: [...document.querySelectorAll(".ls-ans")].map((x) => x.dataset.value), done: !!document.querySelector(".ls-ans.correct"), big: document.querySelector(".ls-scr .ls-big")?.textContent || "", over: !!document.querySelector(".es-hs, .cs-side"), aim: document.querySelectorAll(".ls-aim").length, brief: !!document.querySelector(".brf:not(.out)"), film: !!document.querySelector(".film:not(.out)"), cpus: document.querySelectorAll(".ls-name .cpu-i").length, smear: !!document.querySelector(".ls-smear") }));

/** Plays one screen to the end. right(n): whether to get question n right (null: no answer). */
async function playOn(p, name, right, { speed = 5, until = +process.env.UNTIL || 90_000, each } = {}) {
  let last = "", was = "", n = 0, threw = 0, hit = 0; const end = Date.now() + until;
  await p.evaluate((k) => { window.__k = k; }, speed);
  while (Date.now() < end) {
    const s = await see(p).catch(() => null); if (!s) return { n, threw, hit, left: true };
    if (process.env.TELL && (s.q || s.big) !== was) { was = s.q || s.big; console.log(name, ((Date.now() - end + until) / 1000).toFixed(1), was); }
    if (s.over) return { n, threw, hit, over: true };
    if (s.brief) { await shot(p, `${name}-brief`, 300); if (name !== "cal") await p.evaluate(() => document.querySelector(".br-go")?.click()).catch(() => {}); } // Cal never presses: it has to start by itself
    if (s.film) { await shot(p, `${name}-film`, 400); await p.evaluate(() => document.querySelector(".film-skip")?.click()).catch(() => {}); }
    if (s.smear) { hit++; await shot(p, `${name}-smear`, 60); }
    if (s.q && s.q !== last) { last = s.q; n++; if (each && (await each(p, n)) === "stop") return { n, threw, hit, left: true }; }
    if (s.live) { await shot(p, `${name}-question`, 150); const r = right(n); if (r !== null) { const i = s.o.indexOf(ANSWER.get(s.q)); check(i >= 0, `${name}: no right answer on screen for ${s.q}`); await p.locator("button.ls-ans").nth(r ? i : (i + 1) % 4).click({ timeout: 900 }).catch(() => {}); await shot(p, `${name}-locked`, 100); } }
    else if (s.aim && threw < 3) { await shot(p, `${name}-aim`, 80); await p.locator(".ls-aim").first().click({ timeout: 500 }).then(() => threw++, () => {}); await shot(p, `${name}-threw`, 130); }
    else if (s.big && !s.q) { if (/^Off/.test(s.big)) await shot(p, `${name}-off`, 100); if (/win/.test(s.big)) await shot(p, `${name}-round`, 100); await p.evaluate(() => document.querySelector(".ls-stage")?.click()).catch(() => {}); }
    await sleep(60);
  }
  await shot(p, `${name}-stuck`); errors.push(`${name}: the show did not finish (question ${n}): ${await p.evaluate(() => document.body.innerText.replace(/\s+/g, " ").slice(-300))}`); return { n, threw, hit };
}
/** Both screens saw the same questions, answers in the same order, and the same scores after each. */
async function same(a, b, who, least = 5) {
  const [x, y] = await Promise.all([a, b].map((p) => p.evaluate(() => window.log))), both = Object.keys(x).filter((q) => y[q]);
  check(both.length >= least, `${who}: only ${both.length} questions in common`);
  check(Object.keys(x).length === Object.keys(y).length, `${who}: ${Object.keys(x).length} questions on one screen, ${Object.keys(y).length} on the other`);
  for (const q of both) { check(x[q].o === y[q].o, `${who}: answers in another order for ${q}`); if (x[q].s && y[q].s) check(x[q].s === y[q].s, `${who}: after "${q}"\n   ${x[q].s}\n   ${y[q].s}`); }
  return both.length;
}
const found = (p) => p.locator(".fp .lbl", { hasText: "Everybody is here" }).waitFor({ timeout: 20_000 });
const seats = (p) => p.locator(".fp-name").allTextContents();

const tests = {
  async two() {
    const [a, b, c] = await Promise.all([home("Ann", { at: "two", subject: "music" }), home("Bea", { at: "two" }), home("Cal", { at: "two", view: { width: 1280, height: 720 } })]);
    await shot(a, "lobby"); await press(a); await sleep(900); await press(b); await sleep(700); await press(c); await sleep(900); await shot(a, "finding"); await shot(c, "finding-720");
    check((await seats(a)).slice(0, 3).join() === "You,Bea,Cal", `Ann saw ${await seats(a)}`); // the regulars turn up after them, one by one (data/seats.js) check((await seats(b))[0] === "You", "you aren't first");
    await Promise.all([a, b, c].map(found)); await shot(a, "found", 300); check(await a.locator(".fp .cpu-i").count() === 4, "three computer players should be marked");
    const r = await Promise.all([playOn(a, "ann", (n) => n % 6 !== 0), playOn(b, "bea", (n) => n % 5 !== 2), playOn(c, "cal", (n) => n % 3 !== 1)]);
    console.log("two: seen the same", await same(a, b, "Ann and Bea"), await same(b, c, "Bea and Cal"), JSON.stringify(r)); check(r.some((x) => x.threw), "no tomato was thrown");
    await shot(a, "scores", 1500); await shot(a, "scores", 0);
  },
  async cpu() {
    const a = await home("Solo", { at: "cpu" }); await press(a); await sleep(600); await a.locator(".fp .lobby-start").click(); await found(a); check(await a.locator(".fp-name .cpu-i").count() === 5, "five computer players should have sat down");
    const r = await playOn(a, "solo", (n) => n % 4 !== 3); check(r.over, "solo never finished"); console.log("cpu:", JSON.stringify(r)); await shot(a, "solo-scores", 1500);
  },
  async leave() {
    const [a, b, c] = await Promise.all([home("Dee", { at: "leave" }), home("Eli", { at: "leave" }), home("Fay", { at: "leave" })]);
    await press(a); await press(b); await press(c); await sleep(800); await a.locator(".fp .lobby-start").click(); await Promise.all([a, b, c].map(found)); let was = 0;
    const r = await Promise.all([playOn(a, "dee", (n) => n % 5 !== 0, { each: async (p, n) => { if (n === 2) was = (await see(p)).cpus; } }), playOn(b, "eli", () => true), playOn(c, "fay", () => true, { each: async (p, n) => { if (n === 3) { await p.evaluate(() => { location.hash = "#/"; }); return "stop"; } } })]);
    check(was === 3, `${was} computer players at the start`); const now = await a.evaluate(() => 0) ?? 0; void now;
    console.log("leave: seen the same", await same(a, b, "Dee and Eli"), JSON.stringify(r)); const names = await a.evaluate(() => Object.values(window.log).at(-1)?.s); check(/Fay/.test(names || ""), "Fay's seat vanished");
  },
  async blip() { // Gil's connection drops for a moment, then comes back to the same seat; Hal's is slow all along
    const net = { list: [], off: false }, [a, b] = await Promise.all([home("Gil", { at: "blip", sockets: net }), home("Hal", { at: "blip", sockets: { list: [], lag: 250 } })]);
    await press(a); await press(b); await sleep(800); await a.locator(".fp .lobby-start").click(); await Promise.all([a, b].map(found));
    const r = await Promise.all([playOn(a, "gil", (n) => n % 4 !== 0, { each: async (p, n) => { if (n === 2 || n === 5) { net.off = true; const x = net.list.at(-1); x.ws.close(); x.s.close(); setTimeout(() => { net.off = false; }, 700); } } }), playOn(b, "hal", (n) => n % 5 !== 0)]);
    check(net.list.length >= 2, "never came back"); console.log("blip: seen the same", await same(a, b, "Gil and Hal"), "sockets", net.list.length, JSON.stringify(r));
  },
  async cut() { // the connection is gone for good: both carry on, with the computer in the other's seat
    const net = { list: [], off: false }, [a, b] = await Promise.all([home("Ida", { at: "cut", sockets: net }), home("Jon", { at: "cut" })]);
    await press(a); await press(b); await sleep(800); await a.locator(".fp .lobby-start").click(); await Promise.all([a, b].map(found));
    let left = 0; const r = await Promise.all([playOn(a, "ida", () => true, { each: async (p, n) => { if (n === 2) { net.off = true; const x = net.list.at(-1); x.ws.close(); x.s.close(); } if (n > 3) left = Math.max(left, (await see(p)).cpus); } }), playOn(b, "jon", () => true, { each: async (p, n) => { if (n > 6) left += (await see(p)).cpus === 5 ? 100 : 0; } })]);
    check(r[0].over && r[1].over, "somebody was left hanging"); check(left % 100 === 5, "Ida still thinks Jon is there"); check(left > 100, "Jon still thinks Ida is there"); console.log("cut:", JSON.stringify(r));
  },
  async cancel() {
    const a = await home("Kay", { at: "cancel" }); await press(a); await sleep(500); await a.locator(".fp .lobby-howto").click(); check(await a.locator(".fp").count() === 0 && await a.locator(".subject-row").isVisible(), "the lobby didn't come back");
    await press(a); await sleep(500); await a.keyboard.press("Escape"); await sleep(200); check(await a.locator(".fp").count() === 0 && /one-take/.test(a.url()), "Escape should only stop the search");
    const b = await home("Lou", { at: "cancel" }); await press(b); await sleep(600); check((await seats(b)).filter((x) => x !== "Looking").length === 1, "somebody who cancelled is still at the table"); 
    const c = await home("Moe", { at: "small", view: { width: 844, height: 390 } }); await press(c); await sleep(700); await shot(c, "finding-small"); console.log("cancel: ok");
  },
  async phone() { // one phone in the room is still one person: it searches too, and either the phone or the screen can answer
    const tv = await home("Max", { at: "phone" }); await tv.goto(`${base}/app/?nowelcome=2`); const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; })).jsonValue();
    const ph = await (await browser.newContext({ ...devices["iPhone 13"] })).newPage(); ph.on("pageerror", (e) => errors.push(`phone: ${e.message}`)); await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill("Max"); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); await tv.goto(`${base}/app/?nowelcome#/one-take`); await tv.locator(".lobby-start").waitFor(); await sleep(2000);
    await press(tv); await sleep(700); await shot(ph, "phone-finding"); await tv.locator(".fp .lobby-start").click(); await found(tv); let by = 0, crowd = 0;
    const loop = (async () => { for (const end = Date.now() + 100_000; Date.now() < end;) { const s = await ph.evaluate(() => ({ q: document.querySelector(".pk-tiles:not(.locked)") && document.querySelector(".pk-q")?.textContent, o: [...document.querySelectorAll(".pk-tile .t")].map((x) => x.textContent), crowd: !!document.querySelector(".la-crowd:not(.off)"), score: !!document.querySelector(".big-score") })).catch(() => null); if (!s || s.score) return; if (s.q) { const i = s.o.indexOf(ANSWER.get(s.q)); await shot(ph, "phone-question"); await ph.locator(".pk-tile").nth((i + (by % 4 === 2 ? 1 : 0)) % 4).click({ timeout: 700, force: true }).then(() => by++, () => {}); } if (s.crowd) { crowd++; await ph.locator(".la-who").first().click({ timeout: 300 }).catch(() => {}); } await sleep(60); } })();
    const r = await playOn(tv, "max", () => null, { speed: 4 }); await loop; check(by > 3, `the phone answered ${by} times`); check(crowd > 0, "the phone never got tomatoes"); check(r.over, "the phone's show never finished"); console.log(`phone: ${by} answers`, JSON.stringify(r));
  },
};
await Promise.all(Object.entries(tests).filter(([n]) => !only || only.split(",").includes(n)).map(([n, t]) => t().catch((e) => errors.push(`${n}: ${e.message.split("\n").slice(0, 3).join(" ")}`))));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Press Play: all good");
