// node mock.cjs <renders dir> <out dir> <scale> [game...] : the real app's end page with a themed scene laid over it (needs `serve site` on 8787)
const { chromium } = require("playwright"), fs = require("fs"); const [ren, out, scale, ...only] = process.argv.slice(2);
const LOOK = require("./looks.cjs"), names = only.length ? only : Object.keys(LOOK);
const N = ["Kevin", "Annabelle", "Marcus", "Jo", "Christopher", "Dot", "Eli", "Fran"], uri = (f) => "data:image/png;base64," + fs.readFileSync(f).toString("base64");
(async () => { const b = await chromium.launch(); await Promise.all(names.map(async (g) => {
  const L = LOOK[g], p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +scale }); p.on("pageerror", (e) => console.log(g, e.message));
  await p.goto(`http://localhost:8787/?nowelcome#/${L.id || g}`); await p.waitForTimeout(1500);
  await p.evaluate(async ({ L, N, bg, fr, M, id }) => {
    const { nameChipEl } = await import("/js/lib/players.js"), { AVATARS } = await import("/js/data/avatars.js"), { avatarPic } = await import("/js/data/avatars.js"); const A = AVATARS.map((a) => a.id), I = [5, 14, 17, 2, 9, 18, 7, 11];
    const pl = N.map((n, i) => ({ name: n, score: L.scores[i], color: "--p" + (i + 1), icon: A[I[i]] })); pl.forEach((q) => avatarPic(q.icon, q.color));
    const E = (c, h = "", s = {}) => { const e = document.createElement("div"); e.className = c; if (h instanceof Node) e.append(h); else e.innerHTML = h; for (const k in s) k.startsWith("--") ? e.style.setProperty(k, s[k]) : e.style[k] = s[k]; return e; };
    document.body.dataset.cash = id; const r = E("cx"); r.style.cssText = L.css; r.append(E("cx-bg", "", { backgroundImage: `url(${bg})` }));
    const at = (k) => [M[k][0] * 1600, M[k][1] * 900]; const chip = (q, k, d, c) => { const [x, y] = at(k); const e = nameChipEl(q, "cx-chip " + c); Object.assign(e.style, { left: x + "px", top: y + "px", width: d + "px", height: d + "px" }); r.append(e); return e; };
    const lay = L.slots || ["w", "s0", "s1", "s2", "s3", "s4", "s5", "s6"], win = L.winners || 1, D = L.size || [167, 81]; pl.forEach((q, i) => chip(q, lay[i], (L.sizes || [])[i] || (i < win ? D[0] : D[1]), i < win ? "win" : ""));
    if (fr) r.append(E("cx-bg", "", { backgroundImage: `url(${fr})` }));
    const O = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"]; pl.forEach((q, i) => { const k = "c" + (i - 1); let m = M[L.caps?.[i] || k]; if (!m) return; if (L.capY && i >= win) m = [M["s" + (i - 1)][0], L.capY / 900]; r.append(E("cx-cap" + (i < win ? " top" : ""), `<b>${q.name}</b><span><i>${(L.places || O)[i]}</i>${L.unit?.[0] || ""}${q.score.toLocaleString()}</span>`, { left: m[0] * 1600 + "px", top: m[1] * 900 + "px" })); });
    r.append(E("cx-title", L.title));
    r.append(E("cx-side", `<h4>High scores</h4><table>${L.board.map(([n, s], i) => `<tr class="${n === "Kevin" && s === L.scores[0] ? "me" : ""}"><td>${i + 1}</td><td>${n}</td><td>${L.unit?.[0] || ""}${s.toLocaleString()}</td></tr>`).join("")}</table>`));
    r.append(E("cx-foot", `<span class="cx-again"><svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.34-5.66" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M20.5 3.5v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="cx-all">All games</span>`));
    document.querySelector("#app").replaceChildren(); document.body.append(r); await document.fonts.ready;
  }, { L, N, id: g, bg: uri(`${ren}/${g}.png`), fr: fs.existsSync(`${ren}/${g}-front.png`) ? uri(`${ren}/${g}-front.png`) : null, M: JSON.parse(fs.readFileSync(`${ren}/${g}.json`)) });
  await p.addStyleTag({ content: fs.readFileSync(__dirname + "/mock.css", "utf8") + (L.font || "") + (L.more || "") }); await p.waitForTimeout(1500); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${out}/${g}.png` }); if (g === "outrank") fs.writeFileSync(`${out}/${g}.html`, await p.evaluate(() => { const c = document.querySelector(".cx").cloneNode(true); c.querySelectorAll(".cx-bg").forEach((e) => (e.style.backgroundImage = "")); return c.outerHTML; })); await p.close(); console.log(g);
})); await b.close(); })();
