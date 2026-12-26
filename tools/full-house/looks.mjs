// Shows the real game wearing one of the looks from looks.py: the pictures are swapped on their way in and the colours are laid over the css.
// node tools/full-house/looks.mjs <url> <worlds dir> <singers dir> <outdir> studio|revue|jukebox [phones]
import { createRequire } from "node:module"; import { readFileSync } from "node:fs"; import { QUESTIONS } from "../../site/js/data/questions.js";
const { chromium, devices } = createRequire(import.meta.url)("playwright"), [base, worlds, singers, out, look, n = 8] = process.argv.slice(2);
const ANSWER = new Map(Object.values(QUESTIONS).flat().map((q) => [q.q, q.a]));
const C = {
  studio: { font: "Sansita Swashed", url: "Sansita+Swashed:wght@800", panel: "#fff8ec", ink: "#2a1220", line: "#ff5a14", k: "#e0246e", ans: "#fff", big: "#fff", glow: "#7a0f3a", shade: "122,15,58", rail: "#e2366f,#b81e55", railink: "#fff3df", cage: "#ff2f7d" },
  revue: { font: "Oleo Script", url: "Oleo+Script:wght@700", panel: "#17101f", ink: "#fff6e2", line: "#f2b63a", k: "#ffcf6a", ans: "#ffffff14", big: "#ffe2a0", glow: "#14040f", shade: "20,4,20", rail: "#8c1048,#5a0830", railink: "#ffe2a0", cage: "#d61f6e" },
  jukebox: { font: "Yesteryear", url: "Yesteryear", panel: "#0f8f8c", ink: "#fff", line: "#ffffff", k: "#ffe08a", ans: "#ffffff26", big: "#fff", glow: "#7a1240", shade: "110,16,60", rail: "#138f8c,#0b6a6a", railink: "#fff", cage: "#ff5f98" },
}[look];
const css = `@import url("https://fonts.googleapis.com/css2?family=${C.url}&display=block");
.fh-stage { --fh: "${C.font}", serif !important; } .fh-big { color: ${C.big}; font-size: ${look === "jukebox" ? 104 : 84}px !important; line-height: .98 !important; font-weight: ${look === "studio" ? 800 : look === "revue" ? 700 : 400} !important; } .fh-says, .fh-say { text-shadow: 0 3px 0 ${C.glow}, 0 5px 18px ${C.glow}, 0 0 5px ${C.glow} !important; }
.fh-hall { box-shadow: 0 0 0 1200px rgb(${C.shade}) !important; } .fh-hall::after { background: linear-gradient(rgba(${C.shade},.9) 112px, rgba(${C.shade},0) 230px) !important; }
.fh-panel { background: ${C.panel} !important; box-shadow: 0 18px 40px rgba(30,2,20,.4), inset 0 0 0 4px ${C.line} !important; } body.ingame main .fh-ask .question { color: ${C.ink} !important; } .fh-k { color: ${C.k} !important; }
.fh-ans { background: ${C.ans} !important; color: ${C.ink} !important; box-shadow: inset 0 0 0 2.5px ${C.line} !important; } .fh-ans.correct { background: #1c9a55 !important; color: #fff !important; } .fh-ans.wrong { background: #b3161d !important; color: #fff !important; }
body.ingame:has(#fh) .nr-bot { background: linear-gradient(${C.rail}) !important; border-top-color: ${C.line} !important; } body.ingame:has(#fh) .nr-bot * { color: ${C.railink} !important; }
.fh-host img[src*=dotty] { left: -59% !important; top: -106.5% !important; } .fh-ask { --h: 74px !important; } .fh-ask .fh-host { margin-top: 44px !important; }
.fh-trio { display: flex; margin: 96px 0 0 -40px; flex: none; } .fh-trio .fh-host { --h: 132px; margin: 0 !important; } .fh-trio .fh-host:not(:first-child) { margin-left: 44px !important; } .fh-board.talk { left: 250px !important; width: 1100px !important; gap: 90px !important; }
body.phone.on-felt[data-felt="lk-house"][data-felt] { background: linear-gradient(rgba(${C.shade},.15), rgba(${C.shade},.6) 34%, rgba(${C.shade},.92) 66%), url(/brand/full-house/hall-phone.webp) center top / cover fixed !important; }
.fh-ptop b { font-family: "${C.font}" !important; font-size: ${look === "jukebox" ? 3.1 : 2.6}rem !important; font-weight: ${look === "studio" ? 800 : look === "revue" ? 700 : 400} !important; color: ${C.big}; } ${look === "revue" ? ".fh-board.smash { translate: 56px 0; }" : ""}`;
const b = await chromium.launch(), errs = [];
const dress = async (ctx) => {
  await ctx.route("**/brand/full-house/*", (r) => { const f = r.request().url().split("/").pop().replace(/\?.*/, ""); const p = f === "dotty.webp" ? `${singers}/diva1.png` : /^diva/.test(f) ? `${singers}/${f}` : f === "hall-phone.webp" ? `${worlds}/${look}-phone.jpg` : f === "bricks.webp" ? `${worlds}/${look}-bricks.png` : f === "hall0.webp" ? `${worlds}/${look}-whole.jpg` : /^hall\d/.test(f) ? `${worlds}/${look}.jpg` : null; return p ? r.fulfill({ body: readFileSync(p), contentType: /png$/.test(p) ? "image/png" : "image/jpeg" }) : r.continue(); });
  await ctx.addInitScript(([k, css]) => { const now = performance.now.bind(performance), t0 = now(), st = setTimeout, si = setInterval; performance.now = () => t0 + (now() - t0) * k; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / k, ...a); window.setInterval = (f, ms, ...a) => si(f, Math.max(4, (ms || 0) / k), ...a); addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = css; document.head.append(s); }); }, [3, css]);
};
const ctx = await b.newContext({ viewport: { width: 1600, height: 900 } }); await dress(ctx); const tv = await ctx.newPage(); tv.on("pageerror", (e) => errs.push(e.message)); await tv.goto(`${base}/?nobrief&nowelcome`);
const room = () => (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, "");
await tv.waitForFunction(() => /^[A-Z]{4}$/.test((Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""))); const code = await tv.evaluate(room), phones = [];
for (const name of ["Ann", "Bea", "Cal", "Dot", "Eli", "Fran", "Gus", "Hal"].slice(0, n)) { const c = await b.newContext({ ...devices["iPhone 13"] }); await dress(c); const p = await c.newPage(); await p.goto(`${base}/play?code=${code}`); await p.locator(".name-input").fill(name); await p.getByRole("button", { name: "Join" }).click(); await p.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor(); phones.push(p); }
await tv.goto(`${base}/?nobrief&nowelcome#/full-house`); await tv.locator(".lobby-start").click(); const got = new Set(), end = Date.now() + 100_000; let asked = 0, last = "";
const shot = async (p, k, ms) => { if (got.has(k)) return; got.add(k); await p.waitForTimeout(ms); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${out}/${look}-${k}.png` }); };
while (Date.now() < end && got.size < 4) {
  const t = await tv.evaluate(() => ({ q: document.querySelector(".fh-board.ask .question")?.textContent, dotty: !!document.querySelector(".fh-board.talk img[src*=dotty]"), smash: !!document.querySelector(".fh-board.smash .fh-big") }));
  if (t.dotty && !got.has("sing")) { await tv.evaluate(() => { const d = document.querySelector(".fh-board.talk .fh-host"), w = document.createElement("div"); w.className = "fh-trio"; d.before(w); for (const i of [2, 1, 3]) { const c = d.cloneNode(true); c.querySelector("img").src = `/brand/full-house/diva${i}.png`; w.append(c); } d.remove(); document.querySelector('.fh-cage').style.visibility = 'hidden'; }); await shot(tv, "sing", 350); await tv.evaluate(() => (document.querySelector(".fh-cage").style.visibility = "")); }
  if (t.smash) await shot(tv, "smash", 250); if (t.q && t.q !== last) { last = t.q; asked++; } if (t.q && asked > 5) await shot(tv, "question", 350);
  await Promise.all(phones.map(async (p) => { const s = await p.evaluate(() => ({ q: document.querySelector(".pk-tiles:not(.locked)") && document.querySelector(".pk-q")?.textContent, o: [...document.querySelectorAll(".pk-tile .t")].map((x) => x.textContent), dab: !!document.querySelector(".fh-cell:not(:disabled)"), n: document.querySelector(".fh-ptop .fh-ball")?.dataset.n }));
    if (s.q) { const i = Math.max(0, s.o.indexOf(ANSWER.get(s.q))); await p.locator(".pk-tile").nth(Math.random() < .5 ? i : (i + 1) % 4).click({ timeout: 400 }).catch(() => {}); }
    else if (s.dab) { if (asked > 3 && ![1, 10].includes(+s.n)) await shot(p, "phone", 300); await p.locator(".fh-cell", { hasText: new RegExp(`^${s.n}$`) }).click({ timeout: 400 }).catch(() => {}); } }));
  await tv.waitForTimeout(40);
}
await b.close(); console.log(look, [...got].join(), errs.join("\n"));
