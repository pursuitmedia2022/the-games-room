// Online play in the games built on lib/homes.js: two screens in "different homes" find each other, regulars take the other seats, and both have to see the
// same game to the end (run `npm run dev:nologin` first). Usage: node tests/homes.mjs http://127.0.0.1:8787 [shots-dir] [game,game] [two,leave,cut,solo,phone]
//   two = both play to the end; leave = the second one goes home; cut = the first one's connection dies; solo = nobody else is there; phone = plays on a phone
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], GAMES = (process.argv[4] || "odd-one-out,last-million,double-bill,broadside,final-reel").split(","), WAYS = (process.argv[5] || "two").split(","), errors = [], fast = +process.env.SPEED || 6, limit = +process.env.UNTIL || 280_000;
const SEATS = { "odd-one-out": 6, "last-million": 6 }, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), check = (ok, what) => { if (!ok) errors.push(what); };
const browser = await chromium.launch(), taken = new Set();
const shot = async (p, name) => { if (!shots || taken.has(name)) return; taken.add(name); await p.screenshot({ path: `${shots}/${name}.png` }).catch(() => {}); };

async function home(name, game, at, { sockets, view = shots ? { width: 1600, height: 900 } : { width: 960, height: 600 } } = {}) {
  const ctx = await browser.newContext({ viewport: view });
  await ctx.addInitScript(([name, at]) => {
    localStorage.setItem("gamesroom:table", at); localStorage.setItem("gamesroom:name", name); localStorage.setItem("gamesroom:reel:setup", JSON.stringify({ players: [], opts: { len: "quick" } }));
    const now = performance.now.bind(performance), st = window.setTimeout, si = window.setInterval; let was = now(), t = was, k = 1;
    performance.now = () => { const n = now(); t += (n - was) * k; was = n; return t; };
    Object.defineProperty(window, "__k", { set(v) { performance.now(); k = v; }, get: () => k });
    window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / k, ...a); window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / k), ...a);
  }, [name, `-${process.pid}-${at}`]);
  const p = await ctx.newPage(), who = `${game} ${at} ${name}`; p.who = who; p.log = [];
  p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && !/WebSocket|ERR_|Failed to load/.test(m.text()) && errors.push(`${who}: ${m.text()}`));
  if (sockets) await p.routeWebSocket(/\/api\/online\//, (ws) => { if (sockets.off) return ws.close(); const s = ws.connectToServer(); sockets.list.push({ ws, s }); });
  await p.goto(`${base}/app/?nowelcome#/${game}`); await p.locator(".lobby-start").first().waitFor({ timeout: 20_000 }); await sleep(1500); return p;
}
const press = (p) => p.locator(".lobby-start").first().click(), found = (p) => p.locator(".fp .lbl", { hasText: "Everybody is here" }).waitFor({ timeout: 25_000 });
/** What a person would press next. */
const MOVES = ".mc-key, .mcp-w, button.lm-stake, .ob-crate:not(:disabled), .jb-roll, .aim:not(:disabled), .b2-card:not(.gone), .b2-acts button, .bs-cell, .fr-ans:not(:disabled), .fr-dir, #fr-roll, #fr-next, button.lm-ans:not(:disabled)";
async function playOn(p, { stop, idle, tick } = {}) {
  const end = Date.now() + limit; let n = 0, quiet = ""; await p.evaluate((k) => { window.__k = k; }, fast).catch(() => {});
  while (Date.now() < end) {
    const s = await p.evaluate(([moves, idle]) => {
      if (document.querySelector(".cashier.result")) return { over: true };
      const go = document.querySelector(".br-go") || document.querySelector(".film-skip"); if (go) { go.click(); return { t: "waiting" }; }
      const L = idle ? [] : [...document.querySelectorAll(moves)].filter((x) => x.offsetParent && !x.disabled), b = L[Math.floor(Math.random() * L.length)]; b?.click?.(); if (b) window.__moves = (window.__moves || 0) + 1;
      return { moves: window.__moves || 0, t: (document.querySelector("main") || document.body).innerText.replace(/\s+/g, " ") };
    }, [process.env.MOVES || MOVES, idle]).catch((e) => ({ t: e.message }));
    if (s.over) { await sleep(500); const r = await p.evaluate(() => ({ title: document.querySelector(".es-title")?.textContent, list: [...document.querySelectorAll(".es-list tr")].map((x) => x.textContent), hs: document.querySelector(".es-side")?.innerText.replace(/\s+/g, " "), moves: window.__moves || 0 })); await shot(p, `${p.who.replace(/ /g, "-")}-end`); return { over: true, ...r }; }
    if (s.t && s.t !== quiet) { quiet = s.t; if (process.env.TELL) console.log(p.who, s.t.slice(0, 160)); }
    if (++n % 60 === 0) await shot(p, `${p.who.replace(/ /g, "-")}-${n / 60}`);
    if (stop && s.moves >= stop) return { left: true }; if (tick) await tick(s.moves);
    await sleep(110);
  }
  await shot(p, `${p.who.replace(/ /g, "-")}-stuck`); errors.push(`${p.who}: never finished: ${quiet.slice(0, 300)}`); return {};
}
const same = (g, a, b) => check(a.over && b.over && a.title === b.title && a.list.join() === b.list.join(), `${g}: different endings\n   ${a.title} ${a.list?.join(" | ")}\n   ${b.title} ${b.list?.join(" | ")}`);
const WAY = {
  async two(g) {
    const [a, b] = await Promise.all([home("Ann", g, "two"), home("Bea", g, "two")]); await press(a); await sleep(500); await press(b); await sleep(5000); await shot(a, `${g}-finding`);
    const n = await a.locator(".fp .cpu-i").count(); check(n >= 2, `${g}: no regulars turned up`); await a.locator(".fp .lobby-start").click(); await Promise.all([a, b].map(found)); await shot(a, `${g}-found`);
    check((await a.locator(".fp-name").allTextContents()).includes("Bea"), `${g}: Ann doesn't see Bea`);
    const [x, y] = await Promise.all([playOn(a), playOn(b)]); same(g, x, y); check(x.list?.length === (SEATS[g] || 4), `${g}: ${x.list?.length} players`); console.log(`${g} two:`, x.title, x.list?.join(" | "), "moves", x.moves, y.moves);
  },
  async leave(g) {
    const [a, b] = await Promise.all([home("Cal", g, "leave"), home("Dee", g, "leave")]); await press(a); await press(b); await sleep(900); await a.locator(".fp .lobby-start").click(); await Promise.all([a, b].map(found));
    const [x] = await Promise.all([playOn(a), playOn(b, { stop: 3 }).then(() => b.evaluate(() => { location.hash = "#/"; }))]); check(x.over && x.list.some((t) => /Dee/.test(t)), `${g}: Dee's seat vanished`); console.log(`${g} leave:`, x.title);
  },
  async cut(g) {
    const net = { list: [], off: false }, [a, b] = await Promise.all([home("Eli", g, "cut", { sockets: net }), home("Fay", g, "cut")]); await press(a); await press(b); await sleep(900); await a.locator(".fp .lobby-start").click(); await Promise.all([a, b].map(found));
    const [x, y] = await Promise.all([playOn(a, { tick: (m) => { if (m >= 3 && !net.off) { net.off = true; const s = net.list.at(-1); s.ws.close(); s.s.close(); } } }), playOn(b)]); check(x.over && y.over, `${g}: somebody was left hanging`); console.log(`${g} cut:`, x.title, "/", y.title);
  },
  async solo(g) {
    const a = await home("Gil", g, "solo"); await press(a); await sleep(600); await a.locator(".fp .lobby-start").click(); await found(a); check(await a.locator(".fp-name .cpu-i").count() === (SEATS[g] || 4) - 1, `${g}: the regulars aren't marked`);
    const x = await playOn(a); check(x.over, `${g}: solo never finished`); console.log(`${g} solo:`, x.title, x.list?.join(" | "));
  },
  async phone(g) { // one phone in the room: every move is made there
    const tv = await home("Hal", g, "phone"); await tv.goto(`${base}/app/?nowelcome=2`); const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; })).jsonValue();
    const ph = await (await browser.newContext({ ...devices["iPhone 13"] })).newPage(); ph.on("pageerror", (e) => errors.push(`${g} phone: ${e.message}`)); await ph.goto(`${base}/play?code=${code}`); await ph.locator(".name-input").fill("Hal"); await ph.getByRole("button", { name: "Join" }).click(); await ph.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 });
    await tv.goto(`${base}/app/?nowelcome#/${g}`); await tv.locator(".lobby-start").first().waitFor(); await sleep(2000); await press(tv); await sleep(700); await tv.locator(".fp .lobby-start").click(); await found(tv); let by = 0, over = false, n = 0;
    const loop = (async () => { while (!over) { const hit = await ph.evaluate(() => { const L = [...document.querySelectorAll("main button, #app button, body button")].filter((x) => x.offsetParent && !x.disabled && !x.closest("header, nav, .rail") && x.getBoundingClientRect().top > 110 && !/leave|settings|menu|full|sound|back|again|games|lobby/i.test(x.getAttribute("aria-label") || x.textContent)); const b = L[Math.floor(Math.random() * L.length)]; b?.click(); return !!b; }).catch(() => false); if (hit) by++; const crate = await ph.locator(".obp-crates:not(.locked) .obp-crate").nth(Math.floor(Math.random() * 4)).boundingBox({ timeout: 150 }).catch(() => null); if (crate) { const x = crate.x + crate.width / 2, y = crate.y + crate.height / 2; await ph.mouse.move(x, y); await ph.mouse.down(); await ph.mouse.move(x + 60, y - 80, { steps: 3 }); await ph.mouse.move(x + 130, y - 170, { steps: 3 }); await ph.mouse.up(); by++; }
      const sea = ph.locator("canvas").first(), box = await sea.boundingBox({ timeout: 150 }).catch(() => null); if (box && box.height > 150) await ph.mouse.click(box.x + box.width * (.1 + Math.random() * .8), box.y + box.height * (.1 + Math.random() * .8)).catch(() => {}); if (++n % 15 === 0) await shot(ph, `${g}-phone-${n / 15}`); await sleep(250); } })();
    const x = await playOn(tv, { idle: true }); over = true; await loop; check(x.over && by > 3, `${g}: the phone made ${by} moves`); console.log(`${g} phone:`, x.title, by);
  },
};
await Promise.all(GAMES.flatMap((g) => WAYS.map((w) => WAY[w](g).catch((e) => errors.push(`${g} ${w}: ${e.message.split("\n").slice(0, 3).join(" ")}`)))));
await browser.close();
if (errors.length) { console.error([...new Set(errors)].join("\n")); process.exit(1); }
console.log("Homes: all good");
