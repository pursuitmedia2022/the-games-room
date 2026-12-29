// Looks at the board of Broadside on the TV, through the real lib/bstage.js. usage: node boardshot.mjs <out> <w> <h> <dpr> <players 2-8> <sky 0-2> [lp] [aim]     (web server for site/ on 8790; FONTS as in winfilm.mjs)
import { createRequire } from "node:module"; import fs from "node:fs"; const { chromium } = createRequire(import.meta.url)("playwright");
const [out, w, h, d, n, sky, ...o] = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +d }); p.on("pageerror", (e) => console.log(e.message));
const fonts = process.env.FONTS ? fs.readdirSync(process.env.FONTS).map((f) => [f.replace(/\.\w+$/, ""), "data:font/ttf;base64," + fs.readFileSync(process.env.FONTS + "/" + f, "base64")]) : [];
await p.goto("http://127.0.0.1:8790/?nobrief", { waitUntil: "load" });
await p.evaluate(async ([n, sky, o, fonts]) => {
  document.body.className = "ingame"; document.body.dataset.felt = "lk-seaplay"; if (o.includes("lp")) document.documentElement.classList.add("lphone"); document.querySelectorAll("body > *").forEach((x) => !x.matches("script") && (x.style.display = "none"));
  const { stage } = await import("/js/lib/bstage.js"), S = stage(), l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/css/broadside.css"; document.head.append(l); await new Promise((r) => (l.onload = r)); document.body.append(S.el);
  for (const [a, u] of fonts) document.fonts.add(await new FontFace(a, `url(${u})`).load());
  const ids = ["dregs", "olga", "wigglesworth", "baguette", "gouda", "fondue", "churro", "buck"].slice(0, n), names = ["Kevin", "Annabelle", "Dot", "Christopher", "Fran", "Eli", "Bea", "Gus"], seats = {}; ids.forEach((id, i) => (seats["s" + i] = { id, right: i % 2 === 1 })); S.cast(seats); S.begin();
  const len = n > 2 ? [3, 2] : [5, 4, 3, 3, 2], P = ids.map((id, i) => ({ p: { name: names[i], pic: "ted", color: "--p" + (i + 1) }, side: "s" + i, ships: len.map((l, j) => ({ len: l, hits: (i + j) % 3 === 0 ? 1 : 0, sunk: i === 6 || (i === 1 && j === 1) })), ready: i === 1 || i === 4, out: i === 6, loaded: i === 0, note: "" }));
  n > 2 ? S.crew(P) : S.capsules(P, P[0].p); const M = new Map([13, 52, 71, 88, 34, 19, 92, 4, 40, 76, 99].map((i) => [i, "m"])); for (const i of [65, 66, 45, 27, 37, 47]) M.set(i, "h");
  S.show({ marks: M, quiet: new Set([27, 37, 47]), ships: [{ cells: [27, 37, 47], len: 3, vert: true, side: "churro", wreck: true }, ...(o.includes("mine") ? [{ cells: [70, 71, 72, 73], len: 4, vert: false, side: "dregs" }] : [])] }); if (o.includes("aim")) S.aim([23]); if (o.includes("pins")) S.pins([{ cells: [23], col: "#a02a26" }, { cells: [58], col: "#3a63d8" }, { cells: [81], col: "#f08018" }]); S.weather(+sky); S.more(); window.S = S;
}, [+n, sky, o, fonts]);
await p.waitForTimeout(+sky ? 6000 : 2200); await p.screenshot({ path: out }); await b.close();
