// Looks at the firing and sinking scenes over the real board. usage: node actshot.mjs <out> <w> <h> <dpr> <seconds> <captain> <scene>   (web server for site/ on 8790; FONTS as in winfilm.mjs)
import { createRequire } from "node:module"; import fs from "node:fs"; const { chromium } = createRequire(import.meta.url)("playwright");
const [out, w, h, d, t, id, j] = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +d }); p.on("pageerror", (e) => console.log(e.message));
const fonts = process.env.FONTS ? fs.readdirSync(process.env.FONTS).map((f) => [f.replace(/\.\w+$/, ""), "data:font/ttf;base64," + fs.readFileSync(process.env.FONTS + "/" + f, "base64")]) : [];
await p.goto("http://127.0.0.1:8790/?nobrief", { waitUntil: "load" });
console.log(id, await p.evaluate(async ([id, j, t, fonts]) => {
  document.body.className = "ingame"; document.body.dataset.felt = "lk-seaplay"; if (innerHeight < 500) document.documentElement.classList.add("lphone"); document.querySelectorAll("body > *").forEach((x) => !x.matches("script") && (x.style.display = "none"));
  const D = await import("/js/data/bsactions.js"), kind = D.FIRE.includes(j) ? "fire" : "down"; D.FIRE.splice(0, 9, j); D.DOWN.splice(0, 9, j);
  const { stage } = await import("/js/lib/bstage.js"), S = stage(), l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/css/broadside.css"; document.head.append(l); await new Promise((r) => (l.onload = r)); document.body.append(S.el);
  for (const [a, u] of fonts) document.fonts.add(await new FontFace(a, `url(${u})`).load());
  const all = ["dregs", "olga", "wigglesworth", "baguette", "gouda", "fondue", "churro", "buck"], names = ["Kevin", "Annabelle", "Dot", "Christopher", "Fran", "Eli", "Bea", "Gus"], seats = {}; all.forEach((x, i) => (seats[x] = { id: x, right: i % 2 === 1 })); S.cast(seats); S.begin();
  S.crew(all.map((x, i) => ({ p: { name: names[i] }, side: x, ships: [{ len: 3, hits: 0 }, { len: 2, hits: 0 }] }))); S.show({ marks: new Map([[13, "m"], [52, "m"], [71, "m"], [65, "h"], [66, "h"], [45, "h"], [88, "m"]]) }); await new Promise((r) => setTimeout(r, 1200));
  window.R = "flying"; const go = S.action(kind, id, kind === "fire" ? "Broadside!" : "Christopher’s Man-of-war sunk!", kind === "fire" ? "Christopher fires every gun at once" : "2 ships left").then((v) => (window.R = v)); while (!document.querySelector(".bss")) await new Promise((r) => setTimeout(r, 20)); await new Promise((r) => setTimeout(r, t * 1000)); return window.R;
}, [id, j, +t, fonts])); await p.screenshot({ path: out }); await b.close();
