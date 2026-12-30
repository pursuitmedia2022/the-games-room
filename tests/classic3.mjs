// Broadside and Wordsmith: plays each solo on the TV, then with a TV and two phones through the real
// Worker (run `npm run dev` first). Fails on any page error or a game that doesn't finish.
// Usage: node tests/classic3.mjs http://127.0.0.1:8787 [shots-dir] [game ids, comma separated]
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
import { ART } from "../site/js/data/broadsideart.js";

const base = process.argv[2] || "http://127.0.0.1:8787";
const shots = process.argv[3];
const GAMES = process.argv[4] ? process.argv[4].split(",") : ["broadside", "wordsmith"];
const SPEED = 5;
const browser = await chromium.launch();
const errors = [];
const setup = (ctx) => ctx.addInitScript((speed) => {
  const realNow = performance.now.bind(performance), start = realNow();
  performance.now = () => start + (realNow() - start) * speed;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (fn) => raf(() => fn(performance.now())); // the same clock, or eased movement runs backwards
  const st = window.setTimeout, si = window.setInterval;
  window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / speed, ...a);
  window.setInterval = (fn, ms, ...a) => si(fn, Math.max(4, (ms || 0) / speed), ...a);
}, SPEED);
const watch = (page, who) => {
  page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && !/WebSocket|Failed to load resource/.test(m.text()) && errors.push(`${who}: ${m.text()}`));
};
const tvCtx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
await setup(tvCtx);
const tv = await tvCtx.newPage();
await tv.addInitScript(() => new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => n.className === "bsr" && setTimeout(() => console.log("FLYBY " + n.querySelector("p")?.textContent), 0)))).observe(document, { childList: true, subtree: true })); tv.on("console", (m) => m.text().startsWith("FLYBY") && console.log(m.text())); // Broadside's fly-bys
watch(tv, "TV");
// the painted cut scenes (lib/bsscene.js) that came up
const scenes = []; await tv.exposeFunction("sceneSeen", async (n) => { scenes.push(n); if (shots) { await new Promise((r) => setTimeout(r, 4000 / SPEED)); await tv.screenshot({ path: `${shots}/scene-${n}.png` }).catch(() => {}); } });
await tv.addInitScript(() => { let was = null; setInterval(() => { const n = document.querySelector(".bss")?.dataset.scene || null; if (n && n !== was) window.sceneSeen(n); was = n; }, 100); });
const rnd = (n) => Math.floor(Math.random() * n);
const clickAny = async (loc) => { const n = await loc.count(); if (n) await loc.nth(rnd(n)).click({ timeout: 800 }).catch(() => {}); return n; };

// Broadside plays a cannonball, fire and smoke on every shot (Kevin 2026-12-06), so it gets longer.
async function playOn(id, label, step, limit = +(process.env.LIMIT || (id === "broadside" ? 420_000 : 240_000))) {
  await tv.goto(`${base}/app/${process.env.QUERY || ""}#/${id}`); // QUERY="?laps=2": a short Capitalism
  await tv.getByRole("button", { name: /^(Start|Play)$/ }).click(); await tv.locator(".fp .lobby-start").click({ timeout: 3000 }).catch(() => {}); // Broadside on your own is played online: start without waiting (tests/homes.mjs has the rest)
  const t0 = Date.now();
  let shot = 0;
  while (Date.now() - t0 < limit) {
    if (await tv.locator(".result").count()) break;
    if (shots && shot < +(process.env.SHOTS || 2) && Date.now() - t0 > 8000 + shot * 15000) await tv.screenshot({ path: `${shots}/${label}-${id}-${shot++}.png` });
    await step();
    const next = tv.locator("main .tg-actbar button:visible, main .btn-row button:visible").filter({ hasText: /^(Next|See scores|Final scores)/ });
    if (await next.count()) await next.first().click({ timeout: 500 }).catch(() => {});
    await tv.waitForTimeout(60);
  }
  const done = await tv.locator(".result").count();
  console.log(`${label.padEnd(6)} ${id.padEnd(10)} ${done ? "finished" : "DID NOT FINISH"} in ${Math.round((Date.now() - t0) / 1000)}s`);
  if (!done) { errors.push(`${label} ${id} did not finish`); if (shots) await tv.screenshot({ path: `${shots}/${label}-${id}-stuck.png` }); }
}

// Solo on the TV.
const soloStep = {
  broadside: async () => { if (await clickAny(tv.locator(".b2-card:not(.gone)[tabindex='0']"))) return; if (Math.random() < .5) await clickAny(tv.locator(".b2-special[aria-pressed=false]")); if (await clickAny(tv.locator(".bs-cell"))) return; await clickAny(tv.locator("main .tg-actions button").filter({ hasText: /set sail/ })); },
  wordsmith: async () => {
    if (await tv.locator(".film-skip").count()) return tv.locator(".film-skip").click({ timeout: 800 }).catch(() => {});
    const pass = tv.locator(".ws-acts button", { hasText: /^Pass$/ });
    if (await pass.count()) await pass.click({ timeout: 800 }).catch(() => {});
  },
  outrank: async () => {
    if (await tv.locator(".film-skip").count()) return tv.locator(".film-skip").click({ timeout: 800 }).catch(() => {});
    if (await clickAny(tv.locator(".th-who:not(.gone)"))) return;
    if (!(await clickAny(tv.locator(".th-hand .th-pick:not(:disabled)")))) return;
    await clickAny(tv.locator(".th-hit.to"));
  },
  capitalism: async () => {
    if (await tv.locator(".film-skip").count()) return tv.locator(".film-skip").click({ timeout: 800 }).catch(() => {});
    const open = tv.locator(".capo:not(.bye) .capo-slide:not(.out) .capo-go:not([hidden]):not(.hit)"); // the opening: Greedwich, the rules, the contract, the money
    if (await open.count()) return open.first().click({ timeout: 800 }).catch(() => {});
    if (await clickAny(tv.locator(".ty-card:not(.got)"))) return;
    if (Math.random() < .1 && await tv.locator(".cc-card.can").count()) return tv.locator(".cc-card.can").click({ timeout: 800 }).catch(() => {});
    const b = tv.locator("main .tg-actions button:not([disabled]):not(.cap-hidden), .cp-emp .cap-ebtn:not([disabled])");
    const n = await b.count(); if (!n) return;
    const labels = await b.allTextContents();
    const ok = labels.map((t, k) => k).filter((k) => !/empire/i.test(labels[k]) || Math.random() < .15);
    await b.nth(ok[rnd(ok.length)] ?? 0).click({ timeout: 800 }).catch(() => {});
  },
};
if (!process.env.PARTY_ONLY) for (const id of GAMES) if (id !== "broadside") await playOn(id, "solo", soloStep[id]); // Broadside on your own is played online: tests/homes.mjs
if (process.env.SOLO_ONLY) { await browser.close(); if (errors.length) { console.error("Errors:\n" + [...new Set(errors)].join("\n")); process.exit(1); } console.log(`${GAMES.join(", ")} passed solo.`); process.exit(0); }

// Party: a TV and two phones.
await tv.goto(base + "/app/?nobrief");
// The menu opens a room by itself (join plaque, 2026-12-07) and reuses the solo run's code, so close it and open a
// fresh one: a reused room would replay the solo game's last messages to the phones instead of "You're in".
await tv.locator(".room-btn.live").waitFor({ timeout: 10_000 }).catch(() => {});
await tv.locator(".room-btn").evaluate((b) => b.click()); // the header pill is hidden behind the felt rails now
await tv.locator(".room-pop button").first().waitFor({ state: "attached", timeout: 10_000 });
const closeRoom = tv.getByRole("button", { name: "Close room", includeHidden: true });
if (await closeRoom.count()) await closeRoom.evaluate((b) => b.click());
await tv.getByRole("button", { name: /Open a room/, includeHidden: true }).evaluate((b) => b.click());
const code = (await tv.locator(".room-code").textContent({ timeout: 10_000 })).trim();
const phones = [];
// Broadside: what each phone was last told, so the test players can aim. Two players firing at random need about
// 190 shots at real speed and never finish in time.
const told = [];
for (const name of ["Ann", "Bea", "Cy", "Dot", "Eli", "Fay", "Gus", "Hal"].slice(0, +(process.env.PHONES || 2))) {
  const ctx = await browser.newContext({ ...devices["iPhone 13"] });
  await setup(ctx);
  const ph = await ctx.newPage();
  watch(ph, name);
  const me = phones.length;
  ph.on("websocket", (ws) => ws.on("framereceived", ({ payload }) => { if (!String(payload).includes('"bsfire"')) return; const find = (o) => (o && typeof o === "object" ? (o.look === "bsfire" ? o : Object.values(o).map(find).find(Boolean)) : null); told[me] = find(JSON.parse(payload)) || told[me]; }));
  await ph.goto(`${base}/play?code=${code}`);
  await ph.locator(".name-input").fill(name);
  await ph.getByRole("button", { name: "Join" }).click();
  await ph.locator(".rm-view, .wait-text:has-text(\"You're in\")").first().waitFor({ timeout: 10_000 });
  phones.push(ph);
}
await tv.keyboard.press("Escape");
const phoneShot = {};
async function phoneTurn(ph, i) {
  const pad = (s, o) => ph.locator("#pad " + s, o);
  const snap = async (k) => { if (shots && i === 0 && !phoneShot[k]) { phoneShot[k] = 1; await ph.screenshot({ path: `${shots}/phone-${k}.png` }).catch(() => {}); } };
  if (await pad(".b2p-choose").count()) { await snap("bscap"); return pad(".c3p-btn.gold:not([disabled])").click({ timeout: 800 }).catch(() => {}); }
  if (await pad(".c3p-legend").count()) { await snap("bsfleet"); return pad(".c3p-btn.gold").click({ timeout: 800 }).catch(() => {}); }
  if (await pad(".c3p-minerow").count()) {
    const svg = pad(".c3p-chartwrap"); const b = await svg.boundingBox(); if (!b) return;
    if (await pad(".b2p-specials").count()) { await pad(".b2p-specials button").nth(rnd(3)).click({ timeout: 800 }).catch(() => {}); await snap("bsspecial"); }
    const foe = told[1 - i]?.mine, shot = new Map(told[i]?.shots || []);
    if (foe && Math.random() < .8) {
      const left = foe.flatMap(([a, len, v]) => Array.from({ length: len }, (_, k) => a + k * (v ? 10 : 1))).filter((c) => !shot.has(c));
      if (left.length) { const c = left[rnd(left.length)], C = ART.chart, z = (b.width - 18) / C.w; await ph.mouse.click(b.x + 9 + (C.x + (c % 10 + .5) * C.s) * z, b.y + 9 + (C.y + (Math.floor(c / 10) + .5) * C.s) * z); }
    }
    for (let k = 0; k < 25 && !(await pad(".c3p-btn.gold:not([disabled])").count()); k++)
      await ph.mouse.click(b.x + b.width * (0.15 + Math.random() * 0.8), b.y + b.height * (0.15 + Math.random() * 0.8));
    await snap("bsfire");
    return pad(".c3p-btn.gold:not([disabled])").click({ timeout: 800 }).catch(() => {});
  }
  if (await pad(".rfp-set").count()) { await snap("rfsetup"); return pad(".c3p-btn.gold").click({ timeout: 800 }).catch(() => {}); }
  if (await pad(".rfp-field").count() && await pad(".c3p-title", { hasText: "Your move" }).count()) {
    const can = pad(".rfp-field .rfp-cell"); const n = await can.count();
    for (let k = 0; k < 30 && !(await pad(".c3p-btn.gold:not([disabled])").count()); k++) {
      if (await pad(".rfp-cell.dest").count()) { const atk = pad(".rfp-cell.dest:has(svg)"), dest = pad(".rfp-cell.dest");
        // attack when it can, otherwise march up the screen: two players wandering at random never finish in time
        if ((await atk.count()) && Math.random() < .8) await clickAny(atk);
        else if (Math.random() < .75) await dest.first().click({ timeout: 500 }).catch(() => {});
        else await clickAny(dest);
      } else await can.nth(rnd(n)).click({ timeout: 500 }).catch(() => {});
    }
    await snap("rfmove");
    return pad(".c3p-btn.gold:not([disabled])").click({ timeout: 800 }).catch(() => {});
  }
  if (await pad(".rfp-duel").count()) await snap("rfidle");
  if (await pad(".cap-choose").count()) { await snap("capty"); return pad(".c3p-btn.gold:not([disabled])").click({ timeout: 800 }).catch(() => {}); }
  if (await pad(".cap-open").count()) { // the opening: anybody presses on, everybody signs
    await snap("capopen-" + ((await pad(".cap-open h2").first().textContent({ timeout: 300 }).catch(() => "")) || "city").slice(0, 12).replace(/\W+/g, "-"));
    const line = pad(".cap-oline"), b = (await line.count()) && i === 0 ? await line.boundingBox() : null;
    if (b) { await ph.mouse.move(b.x + 20, b.y + 60); await ph.mouse.down(); for (let k = 0; k < 14; k++) await ph.mouse.move(b.x + 20 + k * 18, b.y + (k % 2 ? 20 : 70)); await ph.mouse.up(); await snap("capopen-signed"); }
    return pad(".cap-open .c3p-btn.gold:not(.hit)").click({ timeout: 800 }).catch(() => {});
  }
  if (await pad(".cap-pbtns").count()) {
    await snap("cap-" + ((await pad(".c3p-title").first().textContent().catch(() => "")) || "x").slice(0, 12).replace(/\W+/g, "-"));
    if (Math.random() < .1 && await pad(".cap-pwallet.can").count()) { await snap("cap-wallet"); return pad(".cap-pwallet.can").click({ timeout: 800 }).catch(() => {}); }
    // eight people bidding at random never get round the board, so most drop out early and most buy what they land on
    if (process.env.FAST && Math.random() < .8) { const b = pad(".cap-pbtns .c3p-btn:not([disabled])"), out = b.filter({ hasText: /out/i }); return ((await out.count()) ? out : b).first().click({ timeout: 800 }).catch(() => {}); }
    return clickAny(pad(".cap-pbtns .c3p-btn:not([disabled])"));
  }
  if (await pad(".ws-p").count()) {
    await snap("wsrack");
    return pad(".c3p-btn", { hasText: /^Pass$/ }).click({ timeout: 800 }).catch((e) => process.env.DEBUG && console.log("pass", e.message.slice(0, 400)));
  }
}
for (const id of GAMES) {
  await playOn(id, "party", async () => { await Promise.all(phones.map(phoneTurn)); });
}
await browser.close();
if (errors.length) { console.error("Errors:\n" + [...new Set(errors)].join("\n")); process.exit(1); }
console.log(`${GAMES.join(", ")} passed solo and with phones.`);
