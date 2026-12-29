// Chess with somebody in another home (Press Play), through the real Worker (run `npm run dev:nologin` first). Both screens have to see the same board
// after every move. Usage: node tests/chessonline.mjs http://127.0.0.1:8787 [shots-dir] [mate|nobody|early|left|late|blip|cut|phone|small]
// RESTART="<command that stops and starts the server>" adds "restart": a new version goes live in the middle of a game.
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4], errors = [];
const check = (ok, what) => { if (!ok) errors.push(what); }, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch();
const shot = async (p, name, wait = 0) => { if (!shots) return; if (wait) await sleep(wait); await p.screenshot({ path: `${shots}/${name}.png` }); };
async function home(name, at, { view = { width: 1280, height: 720 }, net, mobile, brief = false } = {}) {
  const ctx = await browser.newContext({ viewport: view, ...(mobile ? { hasTouch: true, isMobile: true } : {}) });
  await ctx.addInitScript(([name, at]) => {
    localStorage.setItem("gamesroom:table", at); localStorage.setItem("gamesroom:name", name);
    const now = performance.now.bind(performance), st = window.setTimeout, si = window.setInterval; let was = now(), t = was, k = 1;
    performance.now = () => { const n = now(); t += (n - was) * k; was = n; return t; };
    Object.defineProperty(window, "__k", { set(v) { performance.now(); k = v; }, get: () => k });
    window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  }, [name, `-${process.pid}-${at}`]);
  const p = await ctx.newPage(); p.who = name;
  p.on("pageerror", (e) => errors.push(`${at} ${name}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${at} ${name}: ${m.text()}`));
  if (net) await p.routeWebSocket(/\/api\/online\//, (ws) => { if (net.off) return ws.close(); const s = ws.connectToServer(); net.last = { ws, s }; });
  await p.goto(`${base}/?${brief ? "" : "nobrief&"}nowelcome#/chess`); await p.locator(".lobby-start").waitFor({ timeout: 20_000 }); await sleep(1200);
  return p;
}
const press = (p) => p.locator(".lobby3 .lsub > .btn-row .lobby-start").click();
const cut = (net) => { net.off = true; net.last.ws.close(); net.last.s.close(); };
const title = (p, re, timeout = 15_000) => p.locator(".fe-title, .fe-sub", { hasText: re }).first().waitFor({ timeout });
/** Two homes sit down. Gives back [the one with red, the one with teal]. */
async function pair(at, a = {}, b = {}) {
  const two = await Promise.all([home("Ann", at, a), home("Bea", at, b)]);
  await press(two[0]); await sleep(500); await press(two[1]); await sleep(300); if (at === "mate") await shot(two[0], "found", 400);
  return two;
}
async function sides(two) { const first = await Promise.any(two.map((p) => p.locator(".fe-sq.can").first().waitFor({ timeout: 25_000 }).then(() => p))); return [first, two.find((p) => p !== first)]; }
const board = (p) => p.evaluate(() => [...document.querySelectorAll(".fe-sq")].map((x) => x.getAttribute("aria-label")).join());
const sq = (n) => (8 - +n[1]) * 8 + "abcdefgh".indexOf(n[0]);
async function move(p, a, b) { const el = (n, c) => p.locator(`.fe-sq.${c}[data-i="${sq(n)}"]`); await el(a, "can").waitFor({ timeout: 15_000 }); await el(a, "can").click({ timeout: 8000 }); await el(b, "dest").click({ timeout: 8000 }); }
async function agree(red, teal, what) { let x, y; for (let i = 0; i < 60; i++) { [x, y] = [await board(red), await board(teal)]; if (x === y) return; await sleep(100); } errors.push(`${what}: the two boards differ`); }
const OPEN = [["e2", "e4"], ["e7", "e5"], ["g1", "f3"], ["b8", "c6"], ["f1", "c4"], ["f8", "c5"], ["e1", "g1"], ["g8", "f6"]];
async function play(red, teal, moves, from = 0) { for (const [i, [a, b]] of moves.entries()) { const p = (i + from) % 2 ? teal : red; await move(p, a, b); await (p === red ? teal : red).locator(`.fe-sq.can`).first().waitFor({ timeout: 15_000 }).catch(() => {}); await agree(red, teal, `${a}${b}`); } }

const tests = {
  async mate() { // the shortest game there is, with the page that explains it
    const two = await pair("mate", { brief: true, view: { width: 1600, height: 900 } }, { brief: true }); await two[0].locator(".br-go", { hasText: /\(\d+\)/ }).waitFor({ timeout: 15_000 }); await shot(two[0], "brief", 700); await two[0].locator(".br-go").click(); await shot(two[0], "against", 1200); await two[1].locator(".br-go").click();
    const [red, teal] = await sides(two); await shot(red, "red-first", 300); await shot(teal, "teal-waits");
    check(/Your move/.test(await red.locator(".fe-title").textContent()), "red should be told to move"); await title(teal, /is thinking/);
    const near = (p) => p.evaluate(() => document.querySelector('.fe-sq[data-i="60"]').getBoundingClientRect().top > document.querySelector('.fe-sq[data-i="4"]').getBoundingClientRect().top); check(await near(red) && !await near(teal), "each home should have its own side at the front");
    await play(red, teal, [["f2", "f3"], ["e7", "e5"], ["g2", "g4"]]); check(await red.evaluate(() => !localStorage.getItem("gr:save:chess")), "an online game should not be saved"); await move(teal, "d8", "h4");
    await Promise.all([title(teal, /You win/), title(red, new RegExp(`${teal.who} wins`))]); await shot(teal, "won", 900); await shot(red, "lost");
    for (const p of two) await p.locator(".wp-act .btn").waitFor({ timeout: 15_000 }); await shot(red, "poster-red", 2500); for (const p of two) { await p.locator(".wp-act .btn").click(); await p.locator(".result, .cs-again").first().waitFor(); } await sleep(1500); await shot(red, "scores-lost"); await shot(teal, "scores-won"); console.log("mate: played");
  },
  async nobody() { // nobody else is there: a game at home, which can be left and carried on without another search
    const p = await home("Solo", "nobody", { view: { width: 1600, height: 900 } }); await shot(p, "lobby"); await press(p); await sleep(500); check(await p.locator(".fp-seat").count() === 2, "two seats"); await shot(p, "finding"); await p.locator(".fp .lobby-start").click(); await p.locator(".fe-sq.can").first().waitFor({ timeout: 15_000 });
    await move(p, "e2", "e4"); await sleep(3500); const rival = await p.locator(".fe-seat.b .fe-who b").textContent(); check(await p.evaluate(() => !!localStorage.getItem("gr:save:chess")), "a game at home should be saved"); await p.evaluate(() => { location.hash = "#/"; }); await sleep(800); await p.evaluate(() => { location.hash = "#/chess"; }); await p.locator(".lobby-start", { hasText: "Resume" }).waitFor(); await press(p); await p.locator(".fe-sq.can").first().waitFor({ timeout: 15_000 });
    check(await p.locator(".fp").count() === 0, "resuming should not look for anybody"); check(await p.locator(".fe-seat.b .fe-who b").textContent() === rival, "somebody else sat down"); console.log("nobody: ok");
  },
  async early() { const two = await pair("early"), [red, teal] = await sides(two); await play(red, teal, OPEN.slice(0, 2)); await teal.evaluate(() => { location.hash = "#/"; }); await title(red, /had to go/); await shot(red, "early", 200); await move(red, "g1", "f3"); await sleep(1500); await red.locator(".fe-sq.can").first().waitFor({ timeout: 15_000 }); check(/red knight/.test(await board(red)), "the board was lost"); console.log("early: a character plays on"); },
  async left() { const two = await pair("left"), [red, teal] = await sides(two); await play(red, teal, OPEN); await red.evaluate(() => { location.hash = "#/"; }); await title(teal, /You win/); check(/has left the bar/.test(await teal.locator(".fe-sub").textContent()), "it should say who left"); await shot(teal, "left"); console.log("left: won"); },
  async late() { const two = await pair("late"), [red, teal] = await sides(two); for (const p of two) await p.evaluate(() => { window.__k = 12; }); await title(red, /seconds left/, 20_000); await shot(red, "hurry"); await title(teal, /has \d+ seconds? left/); await title(red, /You ran out of time/, 20_000); await title(teal, /ran out of time/); check(/You win/.test(await teal.locator(".fe-title").textContent()), "teal should have won on time"); await shot(teal, "late"); console.log("late: lost on time"); },
  async blip() { const net = {}, two = await pair("blip", { net }), [red, teal] = await sides(two); await play(red, teal, OPEN.slice(0, 3)); cut(net); setTimeout(() => { net.off = false; }, 9000); await play(red, teal, OPEN.slice(3), 3); check(!net.off, "the moves went through without a connection"); console.log("blip: ten seconds away, same board"); },
  async cut() { const net = {}, two = await pair("cut", { net }), [red, teal] = await sides(two); await play(red, teal, OPEN.slice(0, 6)); cut(net); if (two[0] === red) { await sleep(29_000); await move(red, ...OPEN[6]); } await Promise.all([title(two[0], /connection was lost/i, 45_000), title(two[1], /You win/, 45_000)]).catch(async (e) => { errors.push(`cut: ${await two[0].locator(".fe-title").textContent()} / ${await two[1].locator(".fe-title").textContent()}`); }); console.log("cut: done"); void red; void teal; },
  async phone() { // one phone in the room still looks for somebody, and the phone or the screen can move
    const two = [await home("Max", "phone"), await home("Bea", "phone")], tv = two[0]; await tv.goto(`${base}/?nobrief&nowelcome=2`); const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; })).jsonValue();
    const ph = await (await browser.newContext({ ...devices["iPhone 13"] })).newPage(); ph.on("pageerror", (e) => errors.push(`phone: ${e.message}`)); await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill("Max"); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 });
    await tv.goto(`${base}/?nobrief&nowelcome#/chess`); await tv.locator(".lobby-start").waitFor(); await sleep(1800); await press(tv); await sleep(400); await press(two[1]); const [red, teal] = await sides(two), odd = red === tv ? 0 : 1;
    const tap = async (n, c) => { await ph.locator(`.fe-pb .ck-sq.${c}[data-i="${sq(n)}"]`).tap({ timeout: 15_000 }); };
    for (const [i, [a, b]] of OPEN.slice(0, 6).entries()) { if (i % 2 === odd && i < 4) { await tap(a, "can"); if (i === odd) await shot(ph, "phone"); await tap(b, "dest"); } else await move(i % 2 ? teal : red, a, b); await (i % 2 ? red : teal).locator(".fe-sq.can").first().waitFor({ timeout: 15_000 }); await agree(red, teal, `phone ${a}${b}`); }
    if (odd) await play(red, teal, [OPEN[6]], 6); await ph.locator(".fe-quit").waitFor({ timeout: 15_000 }); await ph.evaluate(() => { const b = document.querySelector(".fe-quit"); b.click(); b.click(); }); await Promise.all([title(two[1], /You win/), title(tv, /You gave up/)]); console.log("phone: moved and gave up");
  },
  async small() { // a phone as the main screen, sideways: the plain board
    const two = await pair("small", { view: { width: 844, height: 390 }, mobile: true }), a = two[0]; await shot(a, "small-finding"); const any = ".c3-scene .ck-sq.can, .fe-sq.can"; await Promise.any(two.map((p) => p.locator(any).first().waitFor({ timeout: 25_000 }))); await shot(a, "small", 500); check(await a.locator(".c3-seat").count() === 2 || await a.locator("#fe").count() === 1, "no board on the small screen"); console.log("small: looked at");
  },
  async restart() { const two = await pair("restart"), [red, teal] = await sides(two); await play(red, teal, OPEN.slice(0, 5)); execSync(process.env.RESTART, { stdio: "ignore", shell: "/bin/bash" }); await play(red, teal, OPEN.slice(5), 5); console.log("restart: the game went on"); },
};
const run = Object.entries(tests).filter(([n]) => (only ? only.split(",").includes(n) : n !== "restart" || process.env.RESTART));
await Promise.all(run.map(([n, t]) => t().catch((e) => errors.push(`${n}: ${e.message.split("\n").slice(0, 3).join(" ")}`))));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Chess online: all good");
